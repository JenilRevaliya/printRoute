<?php
// backend/register.php
require_once 'db_connect.php';

// Start session to store messages
session_start();

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = $_POST['name'];
    $email = $_POST['email'];
    $password = $_POST['password'];
    $role = $_POST['role']; // 'user' or 'shop_owner'

    // --- Input Validation (simple example) ---
    if (empty($name) || empty($email) || empty($password)) {
        $_SESSION['message'] = "All fields are required.";
        header("Location: ../frontend/register.html");
        exit();
    }
    
    // --- Hash the password for security ---
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    // --- Prepare and bind the SQL statement ---
    $stmt = $conn->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $name, $email, $hashed_password, $role);

    // --- Execute and check for errors ---
    if ($stmt->execute()) {
        $_SESSION['message'] = "Registration successful! Please log in.";
        header("Location: ../frontend/login.html");
    } else {
        // Check for duplicate email
        if ($conn->errno == 1062) {
            $_SESSION['message'] = "This email address is already registered.";
        } else {
            $_SESSION['message'] = "Error: " . $stmt->error;
        }
        header("Location: ../frontend/register.html");
    }

    $stmt->close();
    $conn->close();
}
?>