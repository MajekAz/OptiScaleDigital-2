<?php
/**
 * OptiScale Digital V4.0 — Newsletter Subscribe Endpoint
 * Uses prepared statements, email validation, and rate limiting.
 */

require_once __DIR__ . '/db_connect.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
}

$ip = optiscale_client_ip();
$wait = optiscale_check_rate_limit(
    $conn,
    'subscribe_form',
    $ip,
    (int)($__optiscaleConfig['form_max_attempts'] ?? 10),
    (int)($__optiscaleConfig['form_window_seconds'] ?? 600),
    false,
    optiscale_rate_limit_retention_seconds($__optiscaleConfig)
);
if ($wait > 0) {
    header('Retry-After: ' . $wait);
    optiscale_json(['success' => false, 'message' => 'Too many requests. Please try again later.'], 429);
}

$data  = optiscale_get_json_body(8192);
$email = strtolower(trim((string)($data['email'] ?? '')));

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 255) {
    optiscale_json(['success' => false, 'message' => 'A valid email address is required'], 400);
}

try {
    $stmt = $conn->prepare('INSERT IGNORE INTO subscribers (email) VALUES (?)');
    $stmt->bind_param('s', $email);
    $stmt->execute();
    $stmt->close();

    optiscale_record_rate_attempt($conn, 'subscribe_form', $ip);

    optiscale_json(['success' => true, 'message' => 'Subscribed'], 201);
} catch (Throwable $e) {
    error_log('[OptiScale Subscribe] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Unable to process subscription'], 500);
} finally {
    $conn->close();
}