<?php
require_once 'db_connect.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(405, ['success' => false, 'message' => 'Method not allowed']);
}
rate_limit('form', 10, 900);

$email = text_field(read_json_body(), 'email', 255);
if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    send_json(400, ['success' => false, 'message' => 'A valid email is required']);
}

// INSERT IGNORE prevents duplicates
$stmt = db()->prepare('INSERT IGNORE INTO subscribers (email) VALUES (?)');
$stmt->bind_param('s', $email);
$stmt->execute();

echo json_encode(['success' => true, 'message' => 'Subscribed']);
