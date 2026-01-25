<?php
// backend/login.php
require_once 'db_connect.php';
session_start();

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $_POST['email'];
    $password = $_POST['password'];

    if (empty($email) || empty($password)) {
        $_SESSION['message'] = "Email and password are required.";
        header("Location: ../frontend/login.html");
        exit();
    }

    // --- Prepare SQL to prevent SQL injection ---
    $stmt = $conn->prepare("SELECT user_id, name, email, password, role, wallet_balance FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows == 1) {
        $user = $result->fetch_assoc();

        // --- Verify the hashed password ---
        if (password_verify($password, $user['password'])) {
            // --- Password is correct, set session variables ---
            $_SESSION['loggedin'] = true;
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['name'] = $user['name'];
            $_SESSION['email'] = $user['email'];
            $_SESSION['role'] = $user['role'];
            $_SESSION['wallet_balance'] = $user['wallet_balance'];

            // --- Redirect based on user role ---
            if ($user['role'] == 'admin') {
                header("Location: ../frontend/admin_dashboard.html");
            } else if ($user['role'] == 'shop_owner') {
                header("Location: ../frontend/shop_dashboard.html");
            } else {
                header("Location: ../frontend/user_dashboard.html");
            }
        } else {
            $_SESSION['message'] = "Invalid password.";
            header("Location: ../frontend/login.html");
        }
    } else {
        $_SESSION['message'] = "No user found with that email address.";
        header("Location: ../frontend/login.html");
    }

    $stmt->close();
    $conn->close();
}
?>