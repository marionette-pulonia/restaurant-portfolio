<?php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dbHost = envValue('DB_HOST', '127.0.0.1');
$dbName = envValue('DB_NAME', 'restaurant_project');
$dbUser = envValue('DB_USER');
$dbPassword = envValue('DB_PASSWORD', '');
try {
    $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPassword, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (Exception $e) {
    try {
        $admin = new PDO("mysql:host={$dbHost};charset=utf8mb4", $dbUser, $dbPassword);
        $admin->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $pdo = new PDO("mysql:host={$dbHost};dbname={$dbName};charset=utf8mb4", $dbUser, $dbPassword, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    } catch (Exception $createError) {
        echo json_encode(['status' => 0, 'message' => 'Veritabanına bağlanılamadı.']);
        exit;
    }
}

$pdo->exec("CREATE TABLE IF NOT EXISTS restaurant_accounts (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    photo LONGTEXT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NULL
) ENGINE=InnoDB");

$pdo->exec("CREATE TABLE IF NOT EXISTS restaurant_sessions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    account_id INT UNSIGNED NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    FOREIGN KEY (account_id) REFERENCES restaurant_accounts(id) ON DELETE CASCADE
) ENGINE=InnoDB");

$pdo->exec("CREATE TABLE IF NOT EXISTS sifre_sifirlama (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL,
    kod VARCHAR(255) NOT NULL,
    olusturma_tarihi DATETIME NOT NULL,
    son_kullanma_tarihi DATETIME NOT NULL,
    INDEX(email)
) ENGINE=InnoDB");

$pdo->exec("CREATE TABLE IF NOT EXISTS email_dogrulama (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    kod VARCHAR(255) NOT NULL,
    olusturma_tarihi DATETIME NOT NULL,
    son_kullanma_tarihi DATETIME NOT NULL,
    UNIQUE(email)
) ENGINE=InnoDB");

 $pdo->exec("CREATE TABLE IF NOT EXISTS auth_rate_limits (
    rate_key VARCHAR(255) PRIMARY KEY,
    attempts INT UNSIGNED NOT NULL DEFAULT 0,
    window_started_at DATETIME NOT NULL,
    blocked_until DATETIME NULL
) ENGINE=InnoDB");

function jsonResponse($status, $message, $extra = []) {
    echo json_encode(array_merge(['status' => $status, 'message' => $message], $extra), JSON_UNESCAPED_UNICODE);
}

function clientIp() { return $_SERVER['REMOTE_ADDR'] ?? 'unknown'; }

function requireRateLimit($pdo, $key, $limit, $windowSeconds, $blockSeconds) {
    $pdo->beginTransaction();
    try {
        $stmt = $pdo->prepare('SELECT attempts, window_started_at, blocked_until FROM auth_rate_limits WHERE rate_key = :key FOR UPDATE');
        $stmt->execute([':key' => $key]);
        $row = $stmt->fetch();
        $now = time();
        if (!$row) {
            $pdo->prepare('INSERT INTO auth_rate_limits (rate_key, attempts, window_started_at) VALUES (:key, 1, NOW())')->execute([':key' => $key]);
            $pdo->commit(); return;
        }
        if (($row['blocked_until'] && strtotime($row['blocked_until']) > $now)) throw new RuntimeException('rate_limited');
        $newWindow = strtotime($row['window_started_at']) + $windowSeconds <= $now;
        $attempts = $newWindow ? 1 : (int) $row['attempts'] + 1;
        if ($attempts > $limit) {
            $pdo->prepare('UPDATE auth_rate_limits SET attempts = :attempts, blocked_until = :blocked_until WHERE rate_key = :key')->execute([':attempts' => $attempts, ':blocked_until' => date('Y-m-d H:i:s', $now + $blockSeconds), ':key' => $key]);
            $pdo->commit();
            http_response_code(429); jsonResponse(0, 'Çox sayda cəhd edildi. Zəhmət olmasa daha sonra yenidən yoxlayın.'); exit;
        }
        $pdo->prepare('UPDATE auth_rate_limits SET attempts = :attempts, window_started_at = IF(:new_window, NOW(), window_started_at), blocked_until = NULL WHERE rate_key = :key')->execute([':attempts' => $attempts, ':new_window' => $newWindow ? 1 : 0, ':key' => $key]);
        $pdo->commit();
    } catch (RuntimeException $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        http_response_code(429); jsonResponse(0, 'Çox sayda cəhd edildi. Zəhmət olmasa daha sonra yenidən yoxlayın.'); exit;
    } catch (Exception $e) {
        if ($pdo->inTransaction()) $pdo->rollBack(); throw $e;
    }
}

function clearRateLimit($pdo, $key) {
    $pdo->prepare('DELETE FROM auth_rate_limits WHERE rate_key = :key')->execute([':key' => $key]);
}

function validPassword($password) {
    return is_string($password) && strlen($password) >= 12 && preg_match('/[a-z]/', $password) && preg_match('/[A-Z]/', $password) && preg_match('/\d/', $password) && preg_match('/[^a-zA-Z\d]/', $password);
}

function setSessionCookie($token, $expiresAt) {
    setcookie('restaurant_session', $token, ['expires' => strtotime($expiresAt), 'path' => '/', 'httponly' => true, 'samesite' => 'Lax', 'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')]);
}

function authHeaders() {
    if (!empty($_COOKIE['restaurant_session'])) return $_COOKIE['restaurant_session'];
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $authorization = $headers['Authorization'] ?? $headers['authorization'] ?? '';
    return trim(str_replace('Bearer', '', $authorization));
}

function currentAccount($pdo) {
    $token = authHeaders();
    if (!$token) return null;
    $stmt = $pdo->prepare("SELECT a.id, a.name, a.email, a.photo
                           FROM restaurant_sessions s
                           JOIN restaurant_accounts a ON a.id = s.account_id
                           WHERE s.token = :token AND s.expires_at > NOW()");
    $stmt->execute([':token' => $token]);
    return $stmt->fetch() ?: null;
}

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$data = json_decode(file_get_contents('php://input'), true) ?: [];

if ($method === 'POST' && str_ends_with($path, '/register/request')) {
    $name = trim($data['name'] ?? '');
    $email = strtolower(trim($data['email'] ?? ''));
    $password = $data['password'] ?? '';

    requireRateLimit($pdo, 'register:ip:' . clientIp(), 5, 3600, 3600);
    requireRateLimit($pdo, 'register:email:' . $email, 3, 3600, 3600);

    if ($name === '' || $email === '' || !validPassword($password)) {
        jsonResponse(0, 'Geçerli isim, e-posta ve en az 6 karakterlik şifre girin.');
        exit;
    }

    $check = $pdo->prepare('SELECT id FROM restaurant_accounts WHERE email = :email');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        jsonResponse(0, 'Bu e-posta adresi zaten kayıtlı.');
        exit;
    }

    $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $now = date('Y-m-d H:i:s');
    $expires = date('Y-m-d H:i:s', time() + 600);

    $pdo->prepare('DELETE FROM email_dogrulama WHERE email = :email OR son_kullanma_tarihi < NOW()')->execute([':email' => $email]);
    $stmt = $pdo->prepare('INSERT INTO email_dogrulama (name, email, password, kod, olusturma_tarihi, son_kullanma_tarihi) VALUES (:name, :email, :password, :kod, :created_at, :expires_at)');
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':password' => password_hash($password, PASSWORD_DEFAULT),
        ':kod' => password_hash($code, PASSWORD_DEFAULT),
        ':created_at' => $now,
        ':expires_at' => $expires
    ]);

    try {
        sendResetMail($email, $code, 'Hesap Doğrulama Kodu', 'Hesap oluşturma doğrulama kodunuz');
        jsonResponse(1, 'Doğrulama kodu e-posta adresinize gönderildi.');
    } catch (Exception $e) {
        $pdo->prepare('DELETE FROM email_dogrulama WHERE email = :email')->execute([':email' => $email]);
        jsonResponse(0, 'E-posta gönderilemedi: ' . $e->getMessage());
    }
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/register/verify')) {
    $email = strtolower(trim($data['email'] ?? ''));
    $code = $data['code'] ?? '';
    requireRateLimit($pdo, 'register-code:email:' . $email, 5, 600, 900);

    $stmt = $pdo->prepare('SELECT * FROM email_dogrulama WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $pending = $stmt->fetch();

    if (!$pending) {
        jsonResponse(0, 'Doğrulama kodu geçersiz. Yeni kod isteyin.');
        exit;
    }
    if (strtotime($pending['son_kullanma_tarihi']) < time()) {
        $pdo->prepare('DELETE FROM email_dogrulama WHERE id = :id')->execute([':id' => $pending['id']]);
        jsonResponse(0, 'Kod süresi dolmuş. Yeni kod isteyin.');
        exit;
    }
    if (!password_verify($code, $pending['kod'])) {
        jsonResponse(0, 'Doğrulama kodu hatalı.');
        exit;
    }

    $check = $pdo->prepare('SELECT id FROM restaurant_accounts WHERE email = :email');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        $pdo->prepare('DELETE FROM email_dogrulama WHERE email = :email')->execute([':email' => $email]);
        jsonResponse(0, 'Bu e-posta adresi zaten kayıtlı.');
        exit;
    }

    $now = date('Y-m-d H:i:s');
    $insert = $pdo->prepare('INSERT INTO restaurant_accounts (name, email, password, photo, created_at) VALUES (:name, :email, :password, NULL, :created_at)');
    $insert->execute([':name' => $pending['name'], ':email' => $pending['email'], ':password' => $pending['password'], ':created_at' => $now]);
    $accountId = $pdo->lastInsertId();

    $token = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', time() + 604800);
    $session = $pdo->prepare('INSERT INTO restaurant_sessions (account_id, token, expires_at) VALUES (:account_id, :token, :expires_at)');
    $session->execute([':account_id' => $accountId, ':token' => $token, ':expires_at' => $expires]);

    $pdo->prepare('DELETE FROM email_dogrulama WHERE email = :email')->execute([':email' => $pending['email']]);

    setSessionCookie($token, $expires);
    jsonResponse(1, 'Hesap oluşturuldu.', ['account' => ['id' => $accountId, 'name' => $pending['name'], 'email' => $pending['email'], 'photo' => null]]);
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/login')) {
    $identifier = trim($data['name'] ?? $data['identifier'] ?? '');
    $password = $data['password'] ?? '';
    requireRateLimit($pdo, 'login:ip:' . clientIp(), 20, 900, 900);
    requireRateLimit($pdo, 'login:identifier:' . strtolower($identifier), 5, 900, 900);

    $normalizedEmail = strtolower($identifier);
    $stmt = $pdo->prepare('SELECT * FROM restaurant_accounts WHERE name = :identifier OR email = :email LIMIT 1');
    $stmt->execute([':identifier' => $identifier, ':email' => $normalizedEmail]);
    $account = $stmt->fetch();

    if (!$account) {
        jsonResponse(0, 'Name or email is incorrect.');
        exit;
    }
    if (!password_verify($password, $account['password'])) {
        jsonResponse(0, 'Password is incorrect.');
        exit;
    }

    clearRateLimit($pdo, 'login:identifier:' . strtolower($identifier));

    $token = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', time() + 604800);
    $session = $pdo->prepare('INSERT INTO restaurant_sessions (account_id, token, expires_at) VALUES (:account_id, :token, :expires_at)');
    $session->execute([':account_id' => $account['id'], ':token' => $token, ':expires_at' => $expires]);

    setSessionCookie($token, $expires);
    jsonResponse(1, 'Giriş başarılı.', ['account' => ['id' => $account['id'], 'name' => $account['name'], 'email' => $account['email'], 'photo' => $account['photo']]]);
    exit;
}

if ($method === 'GET' && str_ends_with($path, '/me')) {
    $account = currentAccount($pdo);
    if (!$account) {
        jsonResponse(0, 'Oturum bulunamadı.');
        exit;
    }
    jsonResponse(1, 'Profil getirildi.', ['account' => $account]);
    exit;
}

if ($method === 'PUT' && str_ends_with($path, '/profile')) {
    $account = currentAccount($pdo);
    if (!$account) {
        jsonResponse(0, 'Oturum bulunamadı.');
        exit;
    }

    $name = trim($data['name'] ?? $account['name']);
    $email = strtolower(trim($data['email'] ?? $account['email']));
    $photo = array_key_exists('photo', $data) ? $data['photo'] : $account['photo'];

    if ($name === '' || $email === '') {
        jsonResponse(0, 'İsim ve e-posta boş bırakılamaz.');
        exit;
    }

    $check = $pdo->prepare('SELECT id FROM restaurant_accounts WHERE email = :email AND id != :id');
    $check->execute([':email' => $email, ':id' => $account['id']]);
    if ($check->fetch()) {
        jsonResponse(0, 'Bu e-posta adresi başka bir hesapta kullanılıyor.');
        exit;
    }

    if (!empty($data['password'])) {
        if (!validPassword($data['password'])) {
            jsonResponse(0, 'Şifre en az 6 karakter olmalıdır.');
            exit;
        }
        $password = password_hash($data['password'], PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('UPDATE restaurant_accounts SET name = :name, email = :email, password = :password, photo = :photo, updated_at = NOW() WHERE id = :id');
        $stmt->execute([':name' => $name, ':email' => $email, ':password' => $password, ':photo' => $photo, ':id' => $account['id']]);
    } else {
        $stmt = $pdo->prepare('UPDATE restaurant_accounts SET name = :name, email = :email, photo = :photo, updated_at = NOW() WHERE id = :id');
        $stmt->execute([':name' => $name, ':email' => $email, ':photo' => $photo, ':id' => $account['id']]);
    }

    jsonResponse(1, 'Profil güncellendi.', ['account' => ['id' => $account['id'], 'name' => $name, 'email' => $email, 'photo' => $photo]]);
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/logout')) {
    $token = authHeaders();
    $stmt = $pdo->prepare('DELETE FROM restaurant_sessions WHERE token = :token');
    $stmt->execute([':token' => $token]);
    setcookie('restaurant_session', '', ['expires' => time() - 3600, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    jsonResponse(1, 'Çıkış yapıldı.');
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/password/request')) {
    $email = strtolower(trim($data['email'] ?? ''));
    $stmt = $pdo->prepare('SELECT id FROM restaurant_accounts WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    if (!$stmt->fetch()) {
        jsonResponse(0, 'Bu e-posta adresine ait hesap bulunamadı.');
        exit;
    }

    $pdo->prepare('DELETE FROM sifre_sifirlama WHERE email = :email OR son_kullanma_tarihi < NOW()')->execute([':email' => $email]);
    $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $codeHash = password_hash($code, PASSWORD_DEFAULT);
    $createdAt = date('Y-m-d H:i:s');
    $expiresAt = date('Y-m-d H:i:s', time() + 600);

    $stmt = $pdo->prepare('INSERT INTO sifre_sifirlama (email, kod, olusturma_tarihi, son_kullanma_tarihi) VALUES (:email, :kod, :created_at, :expires_at)');
    $stmt->execute([':email' => $email, ':kod' => $codeHash, ':created_at' => $createdAt, ':expires_at' => $expiresAt]);

    try {
        sendResetMail($email, $code);
        jsonResponse(1, 'Doğrulama kodu e-posta adresinize gönderildi.');
    } catch (Exception $e) {
        $pdo->prepare('DELETE FROM sifre_sifirlama WHERE email = :email')->execute([':email' => $email]);
        jsonResponse(0, 'E-posta gönderilemedi: ' . $e->getMessage());
    }
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/password/verify')) {
    $email = strtolower(trim($data['email'] ?? ''));
    $code = $data['code'] ?? '';
    requireRateLimit($pdo, 'reset-code:email:' . $email, 5, 600, 900);

    $stmt = $pdo->prepare('SELECT id, kod, son_kullanma_tarihi FROM sifre_sifirlama WHERE email = :email ORDER BY id DESC LIMIT 1');
    $stmt->execute([':email' => $email]);
    $reset = $stmt->fetch();

    if (!$reset) {
        jsonResponse(0, 'Kod geçersiz. Yeni kod isteyin.');
    } elseif (strtotime($reset['son_kullanma_tarihi']) < time()) {
        $pdo->prepare('DELETE FROM sifre_sifirlama WHERE id = :id')->execute([':id' => $reset['id']]);
        jsonResponse(0, 'Kod süresi dolmuş. Yeni kod isteyin.');
    } elseif (!password_verify($code, $reset['kod'])) {
        jsonResponse(0, 'Doğrulama kodu hatalı.');
    } else {
        jsonResponse(1, 'Kod doğrulandı.');
    }
    exit;
}

if ($method === 'POST' && str_ends_with($path, '/password/reset')) {
    $email = strtolower(trim($data['email'] ?? ''));
    $code = $data['code'] ?? '';
    $password = $data['password'] ?? '';
    requireRateLimit($pdo, 'reset-code:email:' . $email, 5, 600, 900);

    $stmt = $pdo->prepare('SELECT id, kod, son_kullanma_tarihi FROM sifre_sifirlama WHERE email = :email ORDER BY id DESC LIMIT 1');
    $stmt->execute([':email' => $email]);
    $reset = $stmt->fetch();

    if (!$reset) {
        jsonResponse(0, 'Kod geçersiz. Yeni kod isteyin.');
    } elseif (strtotime($reset['son_kullanma_tarihi']) < time()) {
        $pdo->prepare('DELETE FROM sifre_sifirlama WHERE id = :id')->execute([':id' => $reset['id']]);
        jsonResponse(0, 'Kod süresi dolmuş. Yeni kod isteyin.');
    } elseif (!password_verify($code, $reset['kod'])) {
        jsonResponse(0, 'Doğrulama kodu hatalı.');
    } elseif (!validPassword($password)) {
        jsonResponse(0, 'Şifre en az 6 karakter olmalıdır.');
    } else {
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $pdo->prepare('UPDATE restaurant_accounts SET password = :password, updated_at = NOW() WHERE email = :email')->execute([':password' => $passwordHash, ':email' => $email]);
        $pdo->prepare('DELETE FROM sifre_sifirlama WHERE id = :id')->execute([':id' => $reset['id']]);
        jsonResponse(1, 'Şifre başarıyla değiştirildi.');
    }
    exit;
}

function envValue($key, $default = '') {
    static $env = null;
    if ($env === null) {
        $env = [];
        $envPath = dirname(__DIR__) . '/.env';
        if (file_exists($envPath)) {
            foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
                if (str_starts_with(ltrim($line), '#') || !str_contains($line, '=')) continue;
                [$name, $value] = explode('=', $line, 2);
                $env[trim($name)] = trim($value);
            }
        }
    }
    return $env[$key] ?? $default;
}

function smtpCommand($socket, $command = null) {
    if ($command !== null) fwrite($socket, $command . "\r\n");
    $response = '';
    while ($line = fgets($socket, 515)) {
        $response .= $line;
        if (strlen($line) < 4 || $line[3] !== '-') break;
    }
    return $response;
}

function sendResetMail($to, $code, $subject = 'Şifre Sıfırlama Kodu', $bodyPrefix = 'Şifre sıfırlama kodunuz') {
    $host = envValue('MAIL_HOST', 'smtp.gmail.com');
    $port = (int) envValue('MAIL_PORT', '587');
    $username = envValue('MAIL_USERNAME');
    $password = str_replace(' ', '', envValue('MAIL_PASSWORD'));
    $fromName = envValue('MAIL_FROM_NAME', 'Restaurant Project');

    if (!$username || !$password) throw new Exception('MAIL_USERNAME veya Gmail uygulama şifresi olan MAIL_PASSWORD tanımlı değil.');

    $socket = fsockopen($host, $port, $errorNumber, $errorMessage, 15);
    if (!$socket) throw new Exception('SMTP sunucusuna bağlanılamadı.');

    smtpCommand($socket);
    smtpCommand($socket, 'EHLO localhost');
    smtpCommand($socket, 'STARTTLS');
    if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
        fclose($socket);
        throw new Exception('SMTP TLS bağlantısı kurulamadı.');
    }

    smtpCommand($socket, 'EHLO localhost');
    smtpCommand($socket, 'AUTH LOGIN');
    smtpCommand($socket, base64_encode($username));
    smtpCommand($socket, base64_encode($password));
    smtpCommand($socket, 'MAIL FROM:<' . $username . '>');
    smtpCommand($socket, 'RCPT TO:<' . $to . '>');
    smtpCommand($socket, 'DATA');

    $body = "$bodyPrefix: {$code}\r\nBu kod 10 dakika geçerlidir.\r\n";
    $headers = "From: {$fromName} <{$username}>\r\nTo: <{$to}>\r\n";
    $headers .= "Subject: $subject\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n";
    fwrite($socket, $headers . $body . "\r\n.\r\n");
    smtpCommand($socket);
    smtpCommand($socket, 'QUIT');
    fclose($socket);
}

jsonResponse(0, 'Geçersiz istek.');
