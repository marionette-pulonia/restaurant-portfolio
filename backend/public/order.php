<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function orderResponse($status, $message, $extra = []) {
    echo json_encode(array_merge(['status' => $status, 'message' => $message], $extra), JSON_UNESCAPED_UNICODE);
}

function orderEnv($key, $default = '') {
    static $values = null;
    if ($values === null) {
        $values = [];
        $path = dirname(__DIR__) . '/.env';
        if (file_exists($path)) foreach (file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            if (!str_starts_with(ltrim($line), '#') && str_contains($line, '=')) {
                [$name, $value] = explode('=', $line, 2);
                $values[trim($name)] = trim($value);
            }
        }
    }
    return $values[$key] ?? $default;
}

$dbHost = orderEnv('DB_HOST', '127.0.0.1');
$dbName = orderEnv('DB_NAME', 'restaurant_project');
$dbUser = orderEnv('DB_USER');
$dbPassword = orderEnv('DB_PASSWORD', '');
try {
    $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (Exception $e) {
    try {
        $admin = new PDO("mysql:host={$dbHost};charset=utf8mb4", $dbUser, $dbPassword);
        $admin->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPassword, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);
    } catch (Exception $createError) {
        orderResponse(0, 'Veritabanına bağlanılamadı.');
        exit;
    }
}

$pdo->exec("CREATE TABLE IF NOT EXISTS restaurant_orders (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    account_id INT UNSIGNED NULL,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    city VARCHAR(100) NOT NULL,
    address_line VARCHAR(500) NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    payment_type VARCHAR(20) NOT NULL,
    payment_last4 VARCHAR(4) NULL,
    payment_brand VARCHAR(30) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'received',
    created_at DATETIME NOT NULL,
    INDEX(account_id)
) ENGINE=InnoDB");

$pdo->exec("CREATE TABLE IF NOT EXISTS restaurant_order_items (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id INT UNSIGNED NOT NULL,
    category VARCHAR(50) NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    FOREIGN KEY (order_id) REFERENCES restaurant_orders(id) ON DELETE CASCADE
) ENGINE=InnoDB");

$token = $_COOKIE['restaurant_session'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!$token) {
        orderResponse(0, 'Sipariş geçmişini görmek için giriş yapın.');
        exit;
    }

    $accountStmt = $pdo->prepare("SELECT a.id FROM restaurant_sessions s
                                  JOIN restaurant_accounts a ON a.id = s.account_id
                                  WHERE s.token = :token AND s.expires_at > NOW() LIMIT 1");
    $accountStmt->execute([':token' => $token]);
    $accountId = $accountStmt->fetchColumn();

    if (!$accountId) {
        orderResponse(0, 'Oturum süresi dolmuş veya oturum geçersiz.');
        exit;
    }

    $orderStmt = $pdo->prepare("SELECT id, customer_name, phone, city, address_line, total,
                                       payment_type, payment_last4, payment_brand, status, created_at
                                FROM restaurant_orders
                                WHERE account_id = :account_id
                                ORDER BY created_at DESC, id DESC");
    $orderStmt->execute([':account_id' => $accountId]);
    $orders = $orderStmt->fetchAll();

    foreach ($orders as &$order) {
        $itemStmt = $pdo->prepare("SELECT category, item_name, unit_price, quantity
                                   FROM restaurant_order_items
                                   WHERE order_id = :order_id");
        $itemStmt->execute([':order_id' => $order['id']]);
        $order['items'] = $itemStmt->fetchAll();
    }
    unset($order);

    orderResponse(1, 'Sipariş geçmişi getirildi.', ['orders' => $orders]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    orderResponse(0, 'Bu uç nokta yalnızca POST isteği kabul eder.');
    exit;
}

$data = json_decode(file_get_contents('php://input'), true) ?: [];
$menu = require dirname(__DIR__) . '/menu.php';
$address = $data['address'] ?? [];
$items = is_array($data['items'] ?? null) ? $data['items'] : [];
$customerName = trim($address['name'] ?? '');
$phone = trim($address['phone'] ?? '');
$city = trim($address['city'] ?? '');
$addressLine = trim($address['line'] ?? '');
$paymentType = in_array($data['payment_type'] ?? '', ['card', 'google', 'apple'], true) ? $data['payment_type'] : '';

if (!$customerName || !$phone || !$city || !$addressLine) {
    orderResponse(0, 'Teslimat adresi bilgileri eksik.');
    exit;
}
if (!$items) {
    orderResponse(0, 'Sipariş sepeti boş.');
    exit;
}
if (!$paymentType) {
    orderResponse(0, 'Geçerli bir ödeme yöntemi seçin.');
    exit;
}

$total = 0.0;
$cleanItems = [];
foreach ($items as $item) {
    $name = trim($item['name'] ?? '');
    $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT);
    if ($name === '' || !isset($menu[$name]) || $quantity === false || $quantity < 1 || $quantity > 20) {
        orderResponse(0, 'Sipariş ürünlerinde geçersiz veri bulundu.');
        exit;
    }
    $category = $menu[$name]['category'];
    $price = $menu[$name]['price'];
    $cleanItems[] = [$category, $name, $price, $quantity];
    $total += $price * $quantity;
}

$accountId = null;
$token = $_COOKIE['restaurant_session'] ?? '';
if ($token) {
    $stmt = $pdo->prepare("SELECT a.id FROM restaurant_sessions s
                           JOIN restaurant_accounts a ON a.id = s.account_id
                           WHERE s.token = :token AND s.expires_at > NOW() LIMIT 1");
    $stmt->execute([':token' => $token]);
    $accountId = $stmt->fetchColumn() ?: null;
}

$paymentLast4 = preg_replace('/\D/', '', (string) ($data['payment_last4'] ?? ''));
$paymentLast4 = $paymentLast4 ? substr($paymentLast4, -4) : null;
$paymentBrand = substr(trim((string) ($data['payment_brand'] ?? '')), 0, 30);

try {
    $pdo->beginTransaction();
    $stmt = $pdo->prepare("INSERT INTO restaurant_orders
        (account_id, customer_name, phone, city, address_line, total, payment_type, payment_last4, payment_brand, status, created_at)
        VALUES (:account_id, :customer_name, :phone, :city, :address_line, :total, :payment_type, :payment_last4, :payment_brand, 'received', NOW())");
    $stmt->execute([
        ':account_id' => $accountId,
        ':customer_name' => $customerName,
        ':phone' => $phone,
        ':city' => $city,
        ':address_line' => $addressLine,
        ':total' => $total,
        ':payment_type' => $paymentType,
        ':payment_last4' => $paymentLast4,
        ':payment_brand' => $paymentBrand
    ]);
    $orderId = (int) $pdo->lastInsertId();

    $itemStmt = $pdo->prepare("INSERT INTO restaurant_order_items
        (order_id, category, item_name, unit_price, quantity)
        VALUES (:order_id, :category, :item_name, :unit_price, :quantity)");
    foreach ($cleanItems as [$category, $name, $price, $quantity]) {
        $itemStmt->execute([
            ':order_id' => $orderId,
            ':category' => $category,
            ':item_name' => $name,
            ':unit_price' => $price,
            ':quantity' => $quantity
        ]);
    }
    $pdo->commit();
    orderResponse(1, 'Sipariş alındı.', ['order_id' => $orderId, 'total' => number_format($total, 2, '.', '')]);
} catch (Exception $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    orderResponse(0, 'Sipariş kaydedilirken bir hata oluştu.');
}
