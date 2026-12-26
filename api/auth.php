<?php
/**
 * OptiScale Digital V4.0.1 — Administrator Session Authentication Endpoint
 *
 * Actions:
 *   GET  /api/auth.php?action=me      -> Check current session & return CSRF token
 *   POST /api/auth.php?action=login   -> Authenticate with JSON { username, password }
 *   POST /api/auth.php?action=logout  -> Terminate session & clear cookie (CSRF-verified)
 *
 * Never accepts credentials via URL query parameters.
 */

require_once __DIR__ . '/db_connect.php';

// Explicitly reject any legacy ?key= query-param authentication attempts
if (isset($_GET['key'])) {
    optiscale_json(['success' => false, 'message' => 'Query-parameter authentication is disabled'], 400);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$action = strtolower((string)($_GET['action'] ?? ($method === 'GET' ? 'me' : '')));

if ($action === 'me' && $method === 'GET') {
    if (optiscale_is_admin_authenticated($__optiscaleConfig)) {
        if (empty($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        optiscale_json([
            'success'       => true,
            'authenticated' => true,
            'username'      => (string)($_SESSION['admin_username'] ?? 'admin'),
            'csrfToken'     => (string)$_SESSION['csrf_token'],
        ]);
    }
    $configuredHash = (string)($__optiscaleConfig['admin_password_hash'] ?? '');
    $isConfigured = $configuredHash !== '' && $configuredHash !== 'CHANGE_ME_PASSWORD_HASH';
    optiscale_json([
        'success'       => true,
        'authenticated' => false,
        'configured'    => $isConfigured,
    ]);
}

if ($action === 'login' && $method === 'POST') {
    optiscale_verify_origin($__optiscaleConfig);
    $body = optiscale_get_json_body(4096);
    $username = optiscale_clean_line((string)($body['username'] ?? ''), 100);
    $password = (string)($body['password'] ?? '');

    if ($username === '' || $password === '') {
        optiscale_json(['success' => false, 'message' => 'Username and password are required'], 400);
    }

    $configuredUser = (string)($__optiscaleConfig['admin_username'] ?? 'admin');
    $configuredHash = (string)($__optiscaleConfig['admin_password_hash'] ?? '');

    if ($configuredHash === '' || $configuredHash === 'CHANGE_ME_PASSWORD_HASH') {
        optiscale_json([
            'success' => false,
            'message' => 'Administrator credentials have not been configured on the server yet.',
        ], 503);
    }

    $ip                  = optiscale_client_ip();
    $normalizedUser      = strtolower($username);
    $maxAttempts         = max(1, (int)($__optiscaleConfig['login_max_attempts'] ?? 5));
    $windowSecs          = max(60, (int)($__optiscaleConfig['login_window_seconds'] ?? 900));
    $ipMaxAttempts       = max($maxAttempts, (int)($__optiscaleConfig['login_ip_max_attempts'] ?? ($maxAttempts * 3)));
    $accountMaxAttempts  = max($maxAttempts, (int)($__optiscaleConfig['login_account_max_attempts'] ?? 10));
    $accountWindowSecs   = max($windowSecs, (int)($__optiscaleConfig['login_account_window_seconds'] ?? 3600));
    $retentionSecs       = optiscale_rate_limit_retention_seconds($__optiscaleConfig);
    $limitKey            = $ip . '|' . $normalizedUser;

    // Acquire advisory lock so concurrent requests cannot race past attempt counters
    $lockName = 'admin_login_guard';
    if (!optiscale_acquire_lock($conn, $lockName, 5)) {
        optiscale_json([
            'success' => false,
            'message' => 'Authentication is temporarily busy. Please try again in a moment.',
        ], 503);
    }

    $reservedIds = [];
    try {
        $pairWait    = optiscale_check_rate_limit($conn, 'admin_login', $limitKey, $maxAttempts, $windowSecs, true, $retentionSecs);
        $ipWait      = optiscale_check_rate_limit($conn, 'admin_login_ip', $ip, $ipMaxAttempts, $windowSecs, true, $retentionSecs);
        $accountWait = optiscale_check_rate_limit($conn, 'admin_login_account', $normalizedUser, $accountMaxAttempts, $accountWindowSecs, true, $retentionSecs);

        // Fail closed if rate-limit storage cannot be queried
        if ($pairWait < 0 || $ipWait < 0 || $accountWait < 0) {
            optiscale_release_lock($conn, $lockName);
            optiscale_json([
                'success' => false,
                'message' => 'Authentication is temporarily unavailable. Please try again later.',
            ], 503);
        }

        $wait = max($pairWait, $ipWait, $accountWait);
        if ($wait > 0) {
            optiscale_release_lock($conn, $lockName);
            header('Retry-After: ' . $wait);
            optiscale_json([
                'success'           => false,
                'message'           => 'Too many failed sign-in attempts. Please wait before trying again.',
                'retryAfterSeconds' => $wait,
            ], 429);
        }

        // Reserve attempt slots atomically BEFORE password verification
        $pairId    = optiscale_record_rate_attempt($conn, 'admin_login', $limitKey);
        $ipId      = optiscale_record_rate_attempt($conn, 'admin_login_ip', $ip);
        $accountId = optiscale_record_rate_attempt($conn, 'admin_login_account', $normalizedUser);

        if ($pairId === null || $ipId === null || $accountId === null) {
            $partial = array_filter([$pairId, $ipId, $accountId], static fn($v) => $v !== null);
            if (!empty($partial)) {
                optiscale_delete_rate_attempt_ids($conn, $partial);
            }
            optiscale_release_lock($conn, $lockName);
            optiscale_json([
                'success' => false,
                'message' => 'Authentication is temporarily unavailable. Please try again later.',
            ], 503);
        }

        $reservedIds = [$pairId, $ipId, $accountId];
    } catch (Throwable $e) {
        error_log('[OptiScale Auth RateLimit] ' . $e->getMessage());
        if (!empty($reservedIds)) {
            optiscale_delete_rate_attempt_ids($conn, $reservedIds);
        }
        optiscale_release_lock($conn, $lockName);
        optiscale_json([
            'success' => false,
            'message' => 'Authentication is temporarily unavailable. Please try again later.',
        ], 503);
    }

    // Release advisory lock before slow password hashing so legitimate traffic is not serialized
    optiscale_release_lock($conn, $lockName);

    // Constant-time username check + bcrypt/Argon2id password verification
    $userMatch = hash_equals(strtolower($configuredUser), $normalizedUser);
    $passMatch = password_verify($password, $configuredHash);

    if (!$userMatch || !$passMatch) {
        // Keep the reserved attempt rows for the observation window
        usleep(random_int(150000, 350000));
        optiscale_json(['success' => false, 'message' => 'Invalid username or password'], 401);
    }

    // Successful sign-in: remove tentative reserved slots and clear this IP+username failure counter
    optiscale_delete_rate_attempt_ids($conn, $reservedIds);
    optiscale_clear_rate_attempts($conn, 'admin_login', $limitKey);
    optiscale_start_session($__optiscaleConfig);
    session_regenerate_id(true);

    $now = time();
    $_SESSION['admin_authenticated'] = true;
    $_SESSION['admin_username']      = $configuredUser;
    $_SESSION['auth_time']           = $now;
    $_SESSION['last_activity']       = $now;
    $_SESSION['ua_hash']             = hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? ''));
    $_SESSION['csrf_token']          = bin2hex(random_bytes(32));

    optiscale_json([
        'success'       => true,
        'authenticated' => true,
        'username'      => $configuredUser,
        'csrfToken'     => $_SESSION['csrf_token'],
    ]);
}

if ($action === 'logout' && $method === 'POST') {
    optiscale_verify_origin($__optiscaleConfig);
    if (optiscale_is_admin_authenticated($__optiscaleConfig)) {
        optiscale_require_csrf($__optiscaleConfig);
    }
    optiscale_clear_session($__optiscaleConfig);
    optiscale_json(['success' => true, 'authenticated' => false]);
}

optiscale_json(['success' => false, 'message' => 'Method or action not allowed'], 405);
