<?php
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(405, ['success' => false, 'message' => 'Method not allowed']);
}
rate_limit('form', 10, 900);

$data = read_json_body();
$name = text_field($data, 'name', 255);
$email = text_field($data, 'email', 255);
$service = text_field($data, 'service', 100);
$b_date = text_field($data, 'date', 10);
$b_time = text_field($data, 'time', 20);
$parsed = DateTime::createFromFormat('!Y-m-d', (string) $b_date);

if (!$name || !$email || $service === null || !$b_time
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || !$parsed || $parsed->format('Y-m-d') !== $b_date) {
    send_json(400, ['success' => false, 'message' => 'Missing or invalid booking details']);
}

$stmt = db()->prepare('INSERT INTO bookings (name, email, service, booking_date, booking_time) VALUES (?, ?, ?, ?, ?)');
$stmt->bind_param('sssss', $name, $email, $service, $b_date, $b_time);
$stmt->execute();

$body = 'Client: ' . one_line($name) . "\nEmail: $email\nTopic: " . one_line($service) . "\nDate: $b_date\nTime: " . one_line($b_time);
mail('info@optiscaledigital.co.uk', 'New Consultation Booking: ' . one_line($name), $body);

echo json_encode(['success' => true, 'message' => 'Booking confirmed']);
