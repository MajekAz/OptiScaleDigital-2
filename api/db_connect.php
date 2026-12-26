<?php
/**
 * OptiScale Digital V4.0 — Database Connection
 *
 * Reads credentials strictly from optiscale_config.php (outside public_html)
 * or api/config.php. Never exposes connection errors to clients.
 */

require_once __DIR__ . '/bootstrap.php';

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli(
        (string)($__optiscaleConfig['db_host'] ?? 'localhost'),
        (string)($__optiscaleConfig['db_user'] ?? ''),
        (string)($__optiscaleConfig['db_pass'] ?? ''),
        (string)($__optiscaleConfig['db_name'] ?? '')
    );
    $conn->set_charset('utf8mb4');
} catch (Throwable $e) {
    error_log('[OptiScale DB Connect] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Database service temporarily unavailable'], 500);
}