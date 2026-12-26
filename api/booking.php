<?php
/**
 * OptiScale Digital V4.0 — Consultation Booking Endpoint
 * Uses prepared statements, strict validation, header-injection protection, and rate limiting.
 */

require_once __DIR__ . '/db_connect.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
}

$ip = optiscale_client_ip();
$wait = optiscale_check_rate_limit(
    $conn,
    'booking_form',
    $ip,
    (int)($__optiscaleConfig['form_max_attempts'] ?? 10),
    (int)($__optiscaleConfig['form_window_seconds'] ?? 600),
    false,
    optiscale_rate_limit_retention_seconds($__optiscaleConfig)
);
if ($wait > 0) {
    header('Retry-After: ' . $wait);
    optiscale_json(['success' => false, 'message' => 'Too many booking requests. Please try again later.'], 429);
}

$data    = optiscale_get_json_body(32768);
$name    = optiscale_clean_line((string)($data['name'] ?? ''), 150);
$email   = trim((string)($data['email'] ?? ''));
$service = optiscale_clean_line((string)($data['service'] ?? 'Consultation'), 100);
$bDate   = trim((string)($data['date'] ?? ''));
$bTime   = optiscale_clean_line((string)($data['time'] ?? ''), 20);

if (
    $name === '' ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $bDate) ||
    $bTime === ''
) {
    optiscale_json(['success' => false, 'message' => 'Please provide valid booking details.'], 400);
}

try {
    $stmt = $conn->prepare('INSERT INTO bookings (name, email, service, booking_date, booking_time) VALUES (?, ?, ?, ?, ?)');
    $stmt->bind_param('sssss', $name, $email, $service, $bDate, $bTime);
    $stmt->execute();
    $stmt->close();

    optiscale_record_rate_attempt($conn, 'booking_form', $ip);

    $to = (string)($__optiscaleConfig['notify_email'] ?? 'info@optiscaledigital.co.uk');
    $safeSubject = 'New Consultation Booking: ' . preg_replace('/[\r\n]+/', ' ', $name);
    $body = "Client: {$name}\nEmail: {$email}\nTopic: {$service}\nDate: {$bDate}\nTime: {$bTime}\n";
    $headers = "From: noreply@optiscaledigital.co.uk\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    @mail($to, $safeSubject, $body, $headers);

    optiscale_json(['success' => true, 'message' => 'Booking confirmed'], 201);
} catch (Throwable $e) {
    error_log('[OptiScale Booking] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Error processing booking'], 500);
} finally {
    $conn->close();
}