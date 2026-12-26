<?php
/**
 * OptiScale Digital V4.0 — Contact Form Endpoint
 * Uses prepared statements, input validation, header-injection protection, and rate limiting.
 */

require_once __DIR__ . '/db_connect.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
}

$ip = optiscale_client_ip();
$wait = optiscale_check_rate_limit(
    $conn,
    'contact_form',
    $ip,
    (int)($__optiscaleConfig['form_max_attempts'] ?? 10),
    (int)($__optiscaleConfig['form_window_seconds'] ?? 600),
    false,
    optiscale_rate_limit_retention_seconds($__optiscaleConfig)
);
if ($wait > 0) {
    header('Retry-After: ' . $wait);
    optiscale_json(['success' => false, 'message' => 'Too many submissions. Please try again later.'], 429);
}

$data    = optiscale_get_json_body(65536);
$name    = optiscale_clean_line((string)($data['name'] ?? ''), 150);
$email   = trim((string)($data['email'] ?? ''));
$service = optiscale_clean_line((string)($data['service'] ?? 'General'), 100);
$message = optiscale_clean_text((string)($data['message'] ?? ''), 5000);

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $message === '') {
    optiscale_json(['success' => false, 'message' => 'Please provide a valid name, email address, and message.'], 400);
}

try {
    $stmt = $conn->prepare('INSERT INTO contacts (name, email, service, message) VALUES (?, ?, ?, ?)');
    $stmt->bind_param('ssss', $name, $email, $service, $message);
    $stmt->execute();
    $stmt->close();

    optiscale_record_rate_attempt($conn, 'contact_form', $ip);

    // Strip CR/LF from headers to prevent email header injection
    $to = (string)($__optiscaleConfig['notify_email'] ?? 'info@optiscaledigital.co.uk');
    $safeSubject = 'New Contact Form Submission: ' . preg_replace('/[\r\n]+/', ' ', $name);
    $body = "Name: {$name}\nEmail: {$email}\nService: {$service}\n\nMessage:\n{$message}\n";
    $headers = "From: noreply@optiscaledigital.co.uk\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    @mail($to, $safeSubject, $body, $headers);

    optiscale_json(['success' => true, 'message' => 'Inquiry received successfully'], 201);
} catch (Throwable $e) {
    error_log('[OptiScale Contact] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Unable to save inquiry'], 500);
} finally {
    $conn->close();
}