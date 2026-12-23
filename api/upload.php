<?php
require_once __DIR__ . '/security.php';
send_api_headers();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json(405, ['error' => 'Method not allowed']);
}
require_admin();

$file = $_FILES['image'] ?? null;
if (!$file || is_array($file['error']) || $file['error'] !== UPLOAD_ERR_OK) {
    send_json(400, ['error' => 'No file uploaded']);
}
if ($file['size'] > 5 * 1024 * 1024) {
    send_json(413, ['error' => 'File is too large (5 MB maximum)']);
}

// The type comes from the file contents, never from the name the browser sent.
$types = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
$info = @getimagesize($file['tmp_name']);
$ext = $types[$info['mime'] ?? ''] ?? null;
if (!$ext) {
    send_json(400, ['error' => 'Only JPG, PNG, WebP and GIF images are accepted']);
}

$uploadDir = __DIR__ . '/../public/uploads/';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
    send_json(500, ['error' => 'Failed to store the file']);
}
$fileName = time() . '-' . bin2hex(random_bytes(8)) . '.' . $ext;
if (!move_uploaded_file($file['tmp_name'], $uploadDir . $fileName)) {
    send_json(500, ['error' => 'Failed to store the file']);
}

echo json_encode(['success' => true, 'url' => '/uploads/' . $fileName, 'name' => basename($file['name'])]);
