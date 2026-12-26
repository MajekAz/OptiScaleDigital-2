<?php
/**
 * OptiScale Digital V4.0 — Locked Database Setup & Migration Script
 *
 * SECURITY:
 *  - Disabled by default (setup_enabled must be explicitly true in config).
 *  - Requires CLI execution OR POST with matching X-Setup-Token header.
 *  - DELETE this file from the live server immediately after setup completes.
 */

require_once __DIR__ . '/db_connect.php';

$isCli = (php_sapi_name() === 'cli');
$setupEnabled = (bool)($__optiscaleConfig['setup_enabled'] ?? false);

if (!$isCli) {
    if (!$setupEnabled) {
        optiscale_json(['success' => false, 'message' => 'Setup endpoint is disabled'], 403);
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        optiscale_json(['success' => false, 'message' => 'Use POST with X-Setup-Token header or run via PHP CLI'], 405);
    }
    $expectedToken = (string)($__optiscaleConfig['setup_token'] ?? '');
    $providedToken = (string)($_SERVER['HTTP_X_SETUP_TOKEN'] ?? '');
    if ($expectedToken === '' || $expectedToken === 'CHANGE_ME_LONG_RANDOM_SETUP_TOKEN' || strlen($expectedToken) < 24 || !hash_equals($expectedToken, $providedToken)) {
        optiscale_json(['success' => false, 'message' => 'Invalid setup token'], 403);
    }
}

$tables = [
    'contacts' => "CREATE TABLE IF NOT EXISTS contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        service VARCHAR(100),
        message TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

    'bookings' => "CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        service VARCHAR(100),
        booking_date DATE NOT NULL,
        booking_time VARCHAR(20) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

    'blog_posts' => "CREATE TABLE IF NOT EXISTS blog_posts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        excerpt TEXT,
        content LONGTEXT,
        author VARCHAR(100),
        category VARCHAR(50),
        image LONGTEXT,
        status VARCHAR(20) DEFAULT 'published',
        scheduled_at DATETIME NULL,
        created_at DATE NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

    'subscribers' => "CREATE TABLE IF NOT EXISTS subscribers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",

    'rate_limits' => "CREATE TABLE IF NOT EXISTS rate_limits (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        key_hash CHAR(64) NOT NULL,
        scope VARCHAR(40) NOT NULL,
        attempted_at DATETIME NOT NULL,
        INDEX idx_rate_key_time (key_hash, attempted_at),
        INDEX idx_rate_time (attempted_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci",
];

$results = [];

try {
    foreach ($tables as $name => $sql) {
        $conn->query($sql);
        $results[] = "Table ready: {$name}";
    }

    // Legacy migration safety: ensure status and scheduled_at columns exist on blog_posts
    $colCheck = $conn->query("SHOW COLUMNS FROM blog_posts LIKE 'status'");
    if ($colCheck && $colCheck->num_rows === 0) {
        $conn->query("ALTER TABLE blog_posts ADD COLUMN status VARCHAR(20) DEFAULT 'published'");
        $results[] = 'Migrated blog_posts: added status column';
    }
    $schedCheck = $conn->query("SHOW COLUMNS FROM blog_posts LIKE 'scheduled_at'");
    if ($schedCheck && $schedCheck->num_rows === 0) {
        $conn->query('ALTER TABLE blog_posts ADD COLUMN scheduled_at DATETIME NULL');
        $results[] = 'Migrated blog_posts: added scheduled_at column';
    }

    // Seed single default post only on brand-new empty blog_posts table
    $check = $conn->query('SELECT id FROM blog_posts LIMIT 1');
    if ($check && $check->num_rows === 0) {
        $title = 'The Future of AI in UK Small Business';
        $excerpt = 'Leveraging automation safely and effectively for UK SMEs.';
        $content = '<p>Artificial Intelligence is no longer just for tech giants. Practical workflow automation helps UK SMEs save time and scale faster.</p>';
        $author = 'OptiScale Team';
        $cat = 'AI Automation';
        $img = 'https://images.unsplash.com/photo-1677442136019-21780ecad995?q=80&w=2070&auto=format&fit=crop';
        $date = date('Y-m-d');

        $stmt = $conn->prepare("INSERT INTO blog_posts (title, excerpt, content, author, category, created_at, image, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'published')");
        $stmt->bind_param('sssssss', $title, $excerpt, $content, $author, $cat, $date, $img);
        $stmt->execute();
        $stmt->close();
        $results[] = 'Default blog post inserted';
    }

    $results[] = 'IMPORTANT: Set setup_enabled => false and DELETE api/setup.php immediately.';

    if ($isCli) {
        echo implode(PHP_EOL, $results) . PHP_EOL;
        exit(0);
    }
    optiscale_json(['success' => true, 'steps' => $results]);
} catch (Throwable $e) {
    error_log('[OptiScale Setup] ' . $e->getMessage());
    if ($isCli) {
        fwrite(STDERR, "Setup failed. Check server error log.\n");
        exit(1);
    }
    optiscale_json(['success' => false, 'message' => 'Setup encountered an error. Check server error logs.'], 500);
} finally {
    $conn->close();
}