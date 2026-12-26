<?php
/**
 * OptiScale Digital V4.0.1 — Secure Authenticated Image Upload Endpoint
 *
 * Safeguards:
 *  - Requires authenticated admin HttpOnly session + valid X-CSRF-Token header
 *  - Strict extension allowlist (jpg, jpeg, png, webp) — blocks PHP, SVG, HTML, JS, etc.
 *  - Real MIME detection (finfo) AND image binary verification (getimagesize)
 *  - 5 MB maximum file size
 *  - Random cryptographic filename (never trusts client filename)
 *  - Safe storage permissions (0750 dir, 0640 file)
 *  - Automatically enforces uploads/.htaccess blocking script execution
 */

require_once __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
}

optiscale_require_admin_auth($__optiscaleConfig);
optiscale_require_csrf($__optiscaleConfig);

if (!isset($_FILES['image']) || !is_array($_FILES['image'])) {
    optiscale_json(['success' => false, 'message' => 'No image file provided'], 400);
}

$file = $_FILES['image'];
$errorCode = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);

if ($errorCode !== UPLOAD_ERR_OK) {
    $message = $errorCode === UPLOAD_ERR_INI_SIZE || $errorCode === UPLOAD_ERR_FORM_SIZE
        ? 'File exceeds maximum permitted upload size'
        : 'Upload failed during transfer';
    optiscale_json(['success' => false, 'message' => $message], 400);
}

$maxBytes = (int)($__optiscaleConfig['upload_max_bytes'] ?? (5 * 1024 * 1024));
$size = (int)($file['size'] ?? 0);
if ($size <= 0 || $size > $maxBytes) {
    optiscale_json(['success' => false, 'message' => 'Image must be between 1 byte and 5 MB'], 400);
}

$tmpName = (string)($file['tmp_name'] ?? '');
if ($tmpName === '' || !is_uploaded_file($tmpName)) {
    optiscale_json(['success' => false, 'message' => 'Invalid upload source'], 400);
}

// Strict allowlist mapping MIME -> canonical safe extension (SVG intentionally excluded to prevent XSS)
$mimeToExt = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
];

$clientExt = strtolower(pathinfo((string)($file['name'] ?? ''), PATHINFO_EXTENSION));
$allowedClientExts = ['jpg', 'jpeg', 'png', 'webp'];
if (!in_array($clientExt, $allowedClientExts, true)) {
    optiscale_json(['success' => false, 'message' => 'Only JPG, PNG, and WebP images are permitted'], 415);
}

// Inspect actual file content MIME type
$finfo = new finfo(FILEINFO_MIME_TYPE);
$detectedMime = strtolower((string)$finfo->file($tmpName));
if (!isset($mimeToExt[$detectedMime])) {
    optiscale_json(['success' => false, 'message' => 'Unsupported or invalid image MIME type'], 415);
}

// Confirm binary structure is a valid raster image
$imageInfo = @getimagesize($tmpName);
if ($imageInfo === false || empty($imageInfo[0]) || empty($imageInfo[1])) {
    optiscale_json(['success' => false, 'message' => 'Uploaded file is not a valid image'], 415);
}

$safeExt = $mimeToExt[$detectedMime];
$configuredUploadDir = trim((string)($__optiscaleConfig['upload_dir'] ?? ''));
if ($configuredUploadDir === '') {
    // Safe default resolved relative to api/upload.php (always <docroot>/uploads)
    $uploadDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
} else {
    $isAbsolute = str_starts_with($configuredUploadDir, '/')
        || (bool)preg_match('/^[A-Za-z]:[\\\\\\/]/', $configuredUploadDir);
    if (!$isAbsolute || preg_match('#(^|[\\\\/])\.\.([\\\\/]|$)#', $configuredUploadDir) || str_contains($configuredUploadDir, "\0")) {
        error_log('[OptiScale Upload] Rejected invalid non-absolute or traversal upload_dir configuration');
        optiscale_json(['success' => false, 'message' => 'Upload storage path is misconfigured'], 500);
    }
    $uploadDir = rtrim($configuredUploadDir, '/\\');
}
$publicBase = rtrim((string)($__optiscaleConfig['upload_public_path'] ?? '/uploads'), '/');

if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0750, true) && !is_dir($uploadDir)) {
        error_log('[OptiScale Upload] Failed to create upload directory');
        optiscale_json(['success' => false, 'message' => 'Unable to prepare upload storage'], 500);
    }
}

$realUploadDir = realpath($uploadDir);
if ($realUploadDir === false) {
    optiscale_json(['success' => false, 'message' => 'Invalid upload storage path'], 500);
}

// Ensure execution prevention rules exist in uploads/.htaccess
$htaccessPath = $realUploadDir . DIRECTORY_SEPARATOR . '.htaccess';
if (!is_file($htaccessPath)) {
    $rules = "# Block script execution and directory listing in uploaded media\n"
        . "Options -Indexes -ExecCGI\n"
        . "<IfModule mod_php.c>\n  php_flag engine off\n</IfModule>\n"
        . "<IfModule mod_php8.c>\n  php_flag engine off\n</IfModule>\n"
        . "<IfModule mod_php7.c>\n  php_flag engine off\n</IfModule>\n"
        . "<FilesMatch \"\\.(?i:php|phtml|phar|php[0-9]|pl|py|cgi|sh|exe|html|htm|svg|js)$\">\n"
        . "  <IfModule mod_authz_core.c>\n    Require all denied\n  </IfModule>\n"
        . "  <IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n  </IfModule>\n"
        . "</FilesMatch>\n"
        . "Header set X-Content-Type-Options \"nosniff\"\n";
    @file_put_contents($htaccessPath, $rules, LOCK_EX);
    @chmod($htaccessPath, 0640);
}

$safeFileName = bin2hex(random_bytes(16)) . '.' . $safeExt;
$targetFile = $realUploadDir . DIRECTORY_SEPARATOR . $safeFileName;

if (!str_starts_with($targetFile, $realUploadDir . DIRECTORY_SEPARATOR)) {
    optiscale_json(['success' => false, 'message' => 'Invalid target file path'], 400);
}

if (!move_uploaded_file($tmpName, $targetFile)) {
    error_log('[OptiScale Upload] move_uploaded_file failed');
    optiscale_json(['success' => false, 'message' => 'Failed to save uploaded image'], 500);
}

@chmod($targetFile, 0640);

$displayName = optiscale_clean_line(basename((string)($file['name'] ?? $safeFileName)), 120);

optiscale_json([
    'success' => true,
    'url'     => $publicBase . '/' . $safeFileName,
    'name'    => $displayName,
], 201);
