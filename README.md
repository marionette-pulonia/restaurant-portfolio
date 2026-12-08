# Sweet & Cozy Restaurant

A full-stack restaurant ordering demo built with React, React Router, Vite, Tailwind CSS, PHP and MySQL. It includes a dessert and drink catalogue, a cart, email verification, password reset and demo orders.

## Preview the interface

Use Node.js 24 and npm. Open a terminal in the repository folder and run:

~~~sh
cd frontend
npm ci
npm run dev -- --strictPort
~~~

Open [http://localhost:5173](http://localhost:5173). You can browse the menu, switch themes and try the cart with the frontend running on its own. Account actions and order submission require the PHP API and MySQL. This repository includes source code for running the demo locally.

## Run the full demo

1. Install PHP 8 or later with PDO MySQL (`pdo_mysql`) and OpenSSL (`openssl`). Start MySQL, create an empty database named `restaurant_project`, and grant a local MySQL user access to that database. The API creates its tables when needed.
2. Copy `backend/.env.example` to `backend/.env` and enter your local database settings. For registration and password reset, configure your own SMTP account in that file. The sample uses Gmail with STARTTLS on port 587. Enter your sender address in `MAIL_USERNAME` and your SMTP app password in `MAIL_PASSWORD`. Keep both local.
3. Open a second terminal in the repository root and start PHP:

   ~~~sh
   php -S localhost:8000 -t backend/public
   ~~~

4. Keep both servers running and use [http://localhost:5173](http://localhost:5173) in your browser. The PHP document root is `backend/public`, which keeps `backend/.env` outside the served directory.

## Try registration and ordering

1. Open [Create Account](http://localhost:5173/create-account). Enter a test name, an email address you can check and a password with at least 12 characters, including uppercase and lowercase letters, a number and a symbol.
2. Submit the form and check the inbox for a **six-digit verification code**. Enter it and select **Verify Email & Create Account**. The code expires after 10 minutes. If it does not arrive, check your spam folder and local SMTP settings.
3. Browse the menu, add an item to the cart and place a demo order using fictional delivery details. Payment screens are demonstrations. Use fictional payment details if you explore them.
4. To try account recovery, open [Forgot Password](http://localhost:5173/forgot-password), request a new code for the test account and follow the prompts to set a new password.

## Where to start in the code

| Feature | Files |
| --- | --- |
| Account creation and password reset | [CreateAccount.jsx](frontend/src/pages/CreateAccount.jsx), [ForgotPassword.jsx](frontend/src/pages/ForgotPassword.jsx), [account.php](backend/public/account.php) |
| Frontend authentication state and API calls | [AuthContext.jsx](frontend/src/context/AuthContext.jsx) |
| Cart and order submission | [CartContext.jsx](frontend/src/context/CartContext.jsx), [Order.jsx](frontend/src/pages/Order.jsx), [order.php](backend/public/order.php) |

The repository includes a sample environment file with blank credential fields. Each reviewer can supply their own local database and SMTP settings to try the full flow.
