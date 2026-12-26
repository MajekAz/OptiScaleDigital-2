<?php
/**
 * OptiScale Digital V4.0 — Protected Administrator Data Endpoint
 *
 * Strictly requires an authenticated HttpOnly admin session cookie.
 * DELETE requests additionally require a valid X-CSRF-Token header.
 */

require_once __DIR__ . '/db_connect.php';

if (isset($_GET['key'])) {
    optiscale_json(['success' => false, 'message' => 'Query-parameter authentication is disabled'], 400);
}

optiscale_require_admin_auth($__optiscaleConfig);

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method === 'GET') {
        $leads = [];

        // 1. Contacts
        $res1 = $conn->query('SELECT id, name, email, service, message, created_at FROM contacts ORDER BY created_at DESC LIMIT 500');
        if ($res1) {
            while ($row = $res1->fetch_assoc()) {
                $row['type'] = 'contact';
                $leads[] = $row;
            }
            $res1->free();
        }

        // 2. Bookings
        $res2 = $conn->query('SELECT id, name, email, service, booking_date, booking_time, created_at FROM bookings ORDER BY created_at DESC LIMIT 500');
        if ($res2) {
            while ($row = $res2->fetch_assoc()) {
                $row['type'] = 'booking';
                $leads[] = $row;
            }
            $res2->free();
        }

        // 3. Subscribers
        $res3 = $conn->query('SELECT id, email, subscribed_at AS created_at FROM subscribers ORDER BY subscribed_at DESC LIMIT 1000');
        if ($res3) {
            while ($row = $res3->fetch_assoc()) {
                $row['type'] = 'subscriber';
                $row['name'] = 'Newsletter Subscriber';
                $row['service'] = 'Newsletter';
                $leads[] = $row;
            }
            $res3->free();
        }

        usort($leads, function (array $a, array $b): int {
            return strtotime((string)$b['created_at']) <=> strtotime((string)$a['created_at']);
        });

        optiscale_json(['success' => true, 'data' => $leads]);
    }

    if ($method === 'DELETE') {
        optiscale_require_csrf($__optiscaleConfig);
        $type = strtolower((string)($_GET['type'] ?? ''));
        $id   = isset($_GET['id']) ? (int)$_GET['id'] : 0;

        $tableMap = [
            'contact'    => 'contacts',
            'booking'    => 'bookings',
            'subscriber' => 'subscribers',
        ];

        if ($id <= 0 || !isset($tableMap[$type])) {
            optiscale_json(['success' => false, 'message' => 'Invalid record type or ID'], 400);
        }

        $table = $tableMap[$type];
        $stmt = $conn->prepare("DELETE FROM {$table} WHERE id = ?");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $deleted = $stmt->affected_rows > 0;
        $stmt->close();

        optiscale_json(['success' => true, 'deleted' => $deleted]);
    }

    optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
} catch (Throwable $e) {
    error_log('[OptiScale AdminData] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Unable to process request'], 500);
} finally {
    $conn->close();
}