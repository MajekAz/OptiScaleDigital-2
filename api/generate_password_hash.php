<?php
/**
 * OptiScale Digital V4.0 — CLI Password Hash Generator
 *
 * Run via SSH/terminal ONLY:
 *   php api/generate_password_hash.php
 *
 * Never accessible over HTTP.
 */

if (php_sapi_name() !== 'cli') {
    http_response_code(403);
    exit('Forbidden: CLI only');
}

echo "Enter new administrator password (input may be visible): ";
$password = rtrim((string)fgets(STDIN), "\r\n");

if (strlen($password) < 12) {
    fwrite(STDERR, "Error: Password must be at least 12 characters long.\n");
    exit(1);
}

$algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_BCRYPT;
$hash = password_hash($password, $algo);

echo "\nCopy this value into 'admin_password_hash' in optiscale_config.php:\n\n";
echo $hash . "\n\n";
