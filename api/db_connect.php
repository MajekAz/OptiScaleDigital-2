<?php
/**
 * OptiScale Digital - Database Connection
 * Credentials are read by app_config(); see README.md. Do not write them here.
 */
require_once __DIR__ . '/security.php';
send_api_headers();

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
set_exception_handler(function ($e) {
    error_log('OptiScale API error: ' . get_class($e) . ' code ' . $e->getCode());
    send_json(500, ['success' => false, 'message' => 'Server error. Please try again later.']);
});

function db() {
    static $conn = null;
    if ($conn === null) {
        $conn = new mysqli(app_config('DB_HOST') ?: 'localhost', app_config('DB_USER'), app_config('DB_PASS'), app_config('DB_NAME'));
        $conn->set_charset('utf8mb4');
    }
    return $conn;
}
