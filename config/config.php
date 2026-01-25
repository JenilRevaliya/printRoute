<?php
// config/config.php

// --- DATABASE CREDENTIALS ---
// Best practice: Use environment variables instead of hardcoding credentials.
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'printroute_db');

// --- API KEYS ---
// Replace with your actual API keys
define('GOOGLE_MAPS_API_KEY', 'api'); 
define('PAYMENT_GATEWAY_API_KEY', 'YOUR_PAYMENT_GATEWAY_API_KEY');
define('PAYMENT_GATEWAY_SECRET', 'YOUR_PAYMENT_GATEWAY_SECRET');

// --- SITE SETTINGS ---
define('SITE_URL', 'http://localhost/printRoute');
define('PLATFORM_FEE_PERCENTAGE', 5.0); // 5% fee

?>