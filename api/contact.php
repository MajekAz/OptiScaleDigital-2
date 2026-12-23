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
$message = text_field($data, 'message', 10000);

if (!$name || !$email || $service === null || $message === null || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(400, ['success' => false, 'message' => 'Invalid input']);
}

$stmt = db()->prepare('INSERT INTO contacts (name, email, service, message) VALUES (?, ?, ?, ?)');
$stmt->bind_param('ssss', $name, $email, $service, $message);
$stmt->execute();

$body = 'Name: ' . one_line($name) . "\nEmail: $email\nService: " . one_line($service) . "\n\nMessage:\n$message";
mail('info@optiscaledigital.co.uk', 'New Contact Form Submission: ' . one_line($name), $body);

echo json_encode(['success' => true, 'message' => 'Inquiry received successfully']);
