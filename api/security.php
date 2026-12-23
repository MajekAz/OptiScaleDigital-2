<?php
/**
 * Shared security helpers. Including this file outputs no body.
 * Settings come from environment variables, or from optiscale-config.php
 * stored one level above the web root. Never commit real values.
 */
function app_config($name) {
    static $file = null;
    if ($file === null) {
        $path = dirname(__DIR__, 2) . '/optiscale-config.php';
        $file = is_file($path) ? (array) require $path : [];
    }
    $value = getenv($name);
    return ($value !== false && $value !== '') ? $value : ($file[$name] ?? '');
}

function send_json($status, $payload) {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function send_api_headers() {
    $allowed = ['https://optiscaledigital.co.uk', 'https://www.optiscaledigital.co.uk'];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (in_array($origin, $allowed, true)) {
        header("Access-Control-Allow-Origin: $origin");
    }
    header('Vary: Origin');
    header('Access-Control-Allow-Headers: Content-Type, X-Admin-Key');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Content-Type: application/json; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        exit;
    }
}

/** True only when a key is configured and matches. Fails closed. */
function is_admin() {
    $expected = app_config('ADMIN_API_KEY');
    return $expected !== '' && hash_equals($expected, (string) ($_SERVER['HTTP_X_ADMIN_KEY'] ?? ''));
}

function require_admin() {
    rate_limit('admin', 60, 900);
    if (!is_admin()) {
        send_json(403, ['success' => false, 'message' => 'Unauthorized']);
    }
}

/** Per-address limit. Stores only a hash of the address and a counter. */
function rate_limit($bucket, $max, $seconds) {
    $id = hash('sha256', $bucket . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''));
    $handle = @fopen(sys_get_temp_dir() . "/optiscale_rl_$id", 'c+');
    if (!$handle) {
        return;
    }
    flock($handle, LOCK_EX);
    $parts = explode(' ', (string) stream_get_contents($handle));
    $reset = (int) $parts[0];
    $count = (int) ($parts[1] ?? 0);
    if ($reset <= time()) {
        $reset = time() + $seconds;
        $count = 0;
    }
    $count++;
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, "$reset $count");
    fclose($handle);
    if ($count > $max) {
        header('Retry-After: ' . max(1, $reset - time()));
        send_json(429, ['success' => false, 'message' => 'Too many requests. Please try again later.']);
    }
}

function read_json_body() {
    $data = json_decode((string) file_get_contents('php://input'), true);
    return is_array($data) ? $data : [];
}

/** Trimmed text field, or null when it is not text or is too long. */
function text_field($data, $name, $max) {
    $value = $data[$name] ?? '';
    if (!is_string($value)) {
        return null;
    }
    $value = trim($value);
    return strlen($value) <= $max ? $value : null;
}

/** Removes line breaks so user input cannot add email headers. */
function one_line($value) {
    return trim(preg_replace('/[\r\n]+/', ' ', $value));
}
