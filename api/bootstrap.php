<?php
/**
 * OptiScale Digital V4.0.1 — Shared Security Bootstrap
 *
 * Provides:
 *  - Safe error suppression (log internally, never leak internals to clients)
 *  - Strict CORS allowlist (no wildcard '*' on authenticated endpoints)
 *  - Hardened HttpOnly / SameSite=Strict / Secure PHP sessions
 *  - Admin session enforcement & CSRF token verification
 *  - Concurrency-safe MySQL-backed rate limiting (fail-closed for auth)
 *  - Safe JSON input/output and validation helpers
 */

if (defined('OPTISCALE_BOOTSTRAPPED')) {
    return;
}
define('OPTISCALE_BOOTSTRAPPED', true);

// Never display PHP errors/stack traces in HTTP responses
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

// Baseline security headers for API responses
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Cache-Control: no-store, no-cache, must-revalidate');

/**
 * Loads server configuration from (in priority order):
 *  1. Outside public_html: <parent>/optiscale_config.php (recommended)
 *  2. api/config.php
 */
function optiscale_load_config(): array
{
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $candidates = [
        dirname(__DIR__, 2) . '/optiscale_config.php', // Outside public_html
        __DIR__ . '/config.php',                       // Inside api/ (protected by api/.htaccess)
    ];

    foreach ($candidates as $path) {
        if (is_file($path) && is_readable($path)) {
            $loaded = require $path;
            if (is_array($loaded)) {
                $config = $loaded;
                return $config;
            }
        }
    }

    http_response_code(503);
    echo json_encode([
        'success' => false,
        'message' => 'Server configuration file is missing. Copy api/config.example.php to optiscale_config.php (outside public_html) or api/config.php.',
    ]);
    exit;
}

function optiscale_is_https(): bool
{
    if (!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off') {
        return true;
    }
    if (!empty($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower((string)$_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https') {
        return true;
    }
    if (!empty($_SERVER['SERVER_PORT']) && (int)$_SERVER['SERVER_PORT'] === 443) {
        return true;
    }
    return false;
}

function optiscale_apply_cors(array $config): void
{
    $allowed = $config['allowed_origins'] ?? [
        'https://optiscaledigital.co.uk',
        'https://www.optiscaledigital.co.uk',
    ];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($origin !== '' && in_array($origin, $allowed, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
        header('Access-Control-Allow-Headers: Content-Type, X-CSRF-Token, X-Requested-With');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    }

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code($origin !== '' && !in_array($origin, $allowed, true) ? 403 : 204);
        exit;
    }
}

function optiscale_start_session(array $config): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $sessionName = (string)($config['session_name'] ?? 'optiscale_admin_sid');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');

    session_name($sessionName);
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => optiscale_is_https(),
        'httponly' => true,
        'samesite' => 'Strict',
    ]);

    session_start();
}

function optiscale_clear_session(array $config): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        $_SESSION = [];
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            [
                'expires'  => time() - 42000,
                'path'     => $params['path'] ?: '/',
                'domain'   => $params['domain'] ?: '',
                'secure'   => (bool)$params['secure'],
                'httponly' => true,
                'samesite' => 'Strict',
            ]
        );
        session_destroy();
    }
}

function optiscale_is_admin_authenticated(array $config): bool
{
    optiscale_start_session($config);

    if (empty($_SESSION['admin_authenticated']) || $_SESSION['admin_authenticated'] !== true) {
        return false;
    }

    $now = time();
    $idleTimeout = (int)($config['session_idle_timeout'] ?? 1800);
    $absTimeout  = (int)($config['session_absolute_timeout'] ?? 28800);

    $authTime     = (int)($_SESSION['auth_time'] ?? 0);
    $lastActivity = (int)($_SESSION['last_activity'] ?? 0);

    if ($authTime <= 0 || ($now - $authTime) > $absTimeout) {
        optiscale_clear_session($config);
        return false;
    }

    if ($lastActivity <= 0 || ($now - $lastActivity) > $idleTimeout) {
        optiscale_clear_session($config);
        return false;
    }

    // Bind session loosely to User-Agent hash to deter simple cookie theft
    $uaHash = hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? ''));
    if (!isset($_SESSION['ua_hash']) || !hash_equals((string)$_SESSION['ua_hash'], $uaHash)) {
        optiscale_clear_session($config);
        return false;
    }

    $_SESSION['last_activity'] = $now;
    return true;
}

function optiscale_require_admin_auth(array $config): void
{
    if (!optiscale_is_admin_authenticated($config)) {
        optiscale_json(['success' => false, 'message' => 'Authentication required'], 401);
    }
}

function optiscale_verify_origin(array $config): void
{
    $allowed = $config['allowed_origins'] ?? [
        'https://optiscaledigital.co.uk',
        'https://www.optiscaledigital.co.uk',
    ];
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && !in_array($origin, $allowed, true)) {
        optiscale_json(['success' => false, 'message' => 'Invalid request origin'], 403);
    }
}

function optiscale_require_csrf(array $config): void
{
    optiscale_verify_origin($config);
    optiscale_start_session($config);

    $expected = (string)($_SESSION['csrf_token'] ?? '');
    $provided = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');

    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        optiscale_json(['success' => false, 'message' => 'Invalid or missing CSRF token'], 403);
    }
}

function optiscale_client_ip(): string
{
    // Prefer REMOTE_ADDR to avoid spoofable X-Forwarded-For bypass of rate limits
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 45);
}

/**
 * Computes the safe retention age (in seconds) for cleaning up stale rate_limits rows.
 * Always exceeds every configured observation window so short-window endpoints never
 * remove active records belonging to longer-window controls.
 */
function optiscale_rate_limit_retention_seconds(array $config): int
{
    return max(
        86400,
        (int)($config['rate_limit_retention_seconds'] ?? 86400),
        (int)($config['login_window_seconds'] ?? 900),
        (int)($config['login_account_window_seconds'] ?? 3600),
        (int)($config['form_window_seconds'] ?? 600)
    );
}

/**
 * Acquires a MySQL advisory lock for concurrency-safe rate-limit check+reserve sections.
 * Returns true if acquired, false on timeout or DB error.
 */
function optiscale_acquire_lock(mysqli $conn, string $lockName, int $timeoutSeconds = 5): bool
{
    $safeName = 'optiscale_' . substr(hash('sha256', $lockName), 0, 48);
    try {
        $stmt = $conn->prepare('SELECT GET_LOCK(?, ?) AS locked');
        if (!$stmt) {
            error_log('[OptiScale Lock] Failed to prepare GET_LOCK statement');
            return false;
        }
        $stmt->bind_param('si', $safeName, $timeoutSeconds);
        $stmt->execute();
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();
        return isset($row['locked']) && (int)$row['locked'] === 1;
    } catch (Throwable $e) {
        error_log('[OptiScale Lock] ' . $e->getMessage());
        return false;
    }
}

function optiscale_release_lock(mysqli $conn, string $lockName): void
{
    $safeName = 'optiscale_' . substr(hash('sha256', $lockName), 0, 48);
    try {
        $stmt = $conn->prepare('SELECT RELEASE_LOCK(?)');
        if ($stmt) {
            $stmt->bind_param('s', $safeName);
            $stmt->execute();
            $stmt->close();
        }
    } catch (Throwable $e) {
        error_log('[OptiScale Lock Release] ' . $e->getMessage());
    }
}

/**
 * Checks whether a scope + identifier has exceeded rate limit within the configured window.
 *
 * Returns:
 *   0  -> allowed
 *  >0  -> remaining wait seconds (rate limit exceeded)
 *  -1  -> rate-limit storage error (only returned when $failClosed === true)
 */
function optiscale_check_rate_limit(
    mysqli $conn,
    string $scope,
    string $identifier,
    int $maxAttempts,
    int $windowSeconds,
    bool $failClosed = false,
    int $retentionSeconds = 86400
): int {
    $keyHash = hash('sha256', $scope . '|' . $identifier);
    $now = time();
    $cutoff = date('Y-m-d H:i:s', $now - max(1, $windowSeconds));
    $safeRetention = max(86400, $windowSeconds, $retentionSeconds);
    $retentionCutoff = date('Y-m-d H:i:s', $now - $safeRetention);

    try {
        // Periodic cleanup deletes ONLY rows older than the global max retention period,
        // never active records belonging to longer observation windows.
        if (random_int(1, 20) === 1) {
            $cleanStmt = $conn->prepare('DELETE FROM rate_limits WHERE attempted_at < ?');
            if ($cleanStmt) {
                $cleanStmt->bind_param('s', $retentionCutoff);
                $cleanStmt->execute();
                $cleanStmt->close();
            }
        }

        $stmt = $conn->prepare('SELECT COUNT(*) AS cnt, MIN(attempted_at) AS oldest FROM rate_limits WHERE key_hash = ? AND attempted_at >= ?');
        if (!$stmt) {
            error_log('[OptiScale RateLimit] Failed to prepare count query');
            return $failClosed ? -1 : 0;
        }
        $stmt->bind_param('ss', $keyHash, $cutoff);
        $stmt->execute();
        $res = $stmt->get_result();
        $row = $res ? $res->fetch_assoc() : null;
        $stmt->close();

        if ($row === null) {
            error_log('[OptiScale RateLimit] Failed to read count result');
            return $failClosed ? -1 : 0;
        }

        $count = (int)($row['cnt'] ?? 0);
        if ($count >= $maxAttempts) {
            $oldestTs = !empty($row['oldest']) ? strtotime((string)$row['oldest']) : $now;
            return max(1, ($oldestTs + $windowSeconds) - $now);
        }
    } catch (Throwable $e) {
        error_log('[OptiScale RateLimit] ' . $e->getMessage());
        return $failClosed ? -1 : 0;
    }
    return 0;
}

/**
 * Records a rate-limit attempt row. Returns the inserted row ID on success, or null on failure.
 */
function optiscale_record_rate_attempt(mysqli $conn, string $scope, string $identifier): ?int
{
    $keyHash = hash('sha256', $scope . '|' . $identifier);
    $now = date('Y-m-d H:i:s');
    try {
        $stmt = $conn->prepare('INSERT INTO rate_limits (key_hash, scope, attempted_at) VALUES (?, ?, ?)');
        if (!$stmt) {
            error_log('[OptiScale RateLimit Record] Failed to prepare insert');
            return null;
        }
        $stmt->bind_param('sss', $keyHash, $scope, $now);
        $ok = $stmt->execute();
        $insertId = $ok ? (int)$conn->insert_id : 0;
        $stmt->close();
        return ($ok && $insertId > 0) ? $insertId : null;
    } catch (Throwable $e) {
        error_log('[OptiScale RateLimit Record] ' . $e->getMessage());
        return null;
    }
}

/**
 * Deletes specific tentative rate-limit row IDs (e.g. after successful login).
 */
function optiscale_delete_rate_attempt_ids(mysqli $conn, array $ids): void
{
    foreach ($ids as $rawId) {
        $id = (int)$rawId;
        if ($id <= 0) {
            continue;
        }
        try {
            $stmt = $conn->prepare('DELETE FROM rate_limits WHERE id = ?');
            if ($stmt) {
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $stmt->close();
            }
        } catch (Throwable $e) {
            error_log('[OptiScale RateLimit Delete ID] ' . $e->getMessage());
        }
    }
}

function optiscale_clear_rate_attempts(mysqli $conn, string $scope, string $identifier): void
{
    $keyHash = hash('sha256', $scope . '|' . $identifier);
    try {
        $stmt = $conn->prepare('DELETE FROM rate_limits WHERE key_hash = ?');
        if ($stmt) {
            $stmt->bind_param('s', $keyHash);
            $stmt->execute();
            $stmt->close();
        }
    } catch (Throwable $e) {
        error_log('[OptiScale RateLimit Clear] ' . $e->getMessage());
    }
}

function optiscale_json(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function optiscale_get_json_body(int $maxBytes = 262144): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || strlen($raw) > $maxBytes) {
        optiscale_json(['success' => false, 'message' => 'Request payload too large or unreadable'], 400);
    }
    if (trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        optiscale_json(['success' => false, 'message' => 'Invalid JSON payload'], 400);
    }
    return $decoded;
}

function optiscale_clean_line(string $value, int $maxLength = 255): string
{
    $clean = str_replace(["\r", "\n", "\0"], ' ', trim($value));
    if (function_exists('mb_substr')) {
        return mb_substr($clean, 0, $maxLength, 'UTF-8');
    }
    return substr($clean, 0, $maxLength);
}

function optiscale_clean_text(string $value, int $maxLength = 5000): string
{
    $clean = str_replace("\0", '', trim($value));
    if (function_exists('mb_substr')) {
        return mb_substr($clean, 0, $maxLength, 'UTF-8');
    }
    return substr($clean, 0, $maxLength);
}

function optiscale_is_safe_image_url(string $url): bool
{
    $url = trim($url);
    if ($url === '') {
        return true;
    }
    if (str_starts_with($url, '/uploads/') || str_starts_with($url, '/images/')) {
        return strpos($url, '..') === false && !preg_match('/[\r\n\0]/', $url);
    }
    $parts = parse_url($url);
    if (!is_array($parts) || empty($parts['scheme']) || empty($parts['host'])) {
        return false;
    }
    $scheme = strtolower((string)$parts['scheme']);
    return in_array($scheme, ['https', 'http'], true);
}

$__optiscaleConfig = optiscale_load_config();
optiscale_apply_cors($__optiscaleConfig);
