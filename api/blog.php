<?php
/**
 * OptiScale Digital V4.0 — Blog API
 *
 * Public GET: returns published posts (and past-scheduled posts) ONLY.
 * Authenticated Admin GET: returns all posts including drafts and future scheduled posts.
 * POST / PUT / DELETE: strictly require authenticated admin session + CSRF token.
 * All HTML content is sanitized server-side via DOMDocument allowlist before saving.
 */

require_once __DIR__ . '/db_connect.php';
require_once __DIR__ . '/sanitizer.php';

if (isset($_GET['key'])) {
    optiscale_json(['success' => false, 'message' => 'Query-parameter authentication is disabled'], 400);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$allowedStatuses = ['draft', 'published', 'scheduled'];

try {
    switch ($method) {
        case 'GET':
            $isAdmin = optiscale_is_admin_authenticated($__optiscaleConfig);
            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

            if ($id > 0) {
                if ($isAdmin) {
                    $stmt = $conn->prepare('SELECT id, title, excerpt, content, author, category, image, status, scheduled_at, created_at AS date, created_at FROM blog_posts WHERE id = ? LIMIT 1');
                } else {
                    $stmt = $conn->prepare("SELECT id, title, excerpt, content, author, category, image, status, scheduled_at, created_at AS date, created_at FROM blog_posts WHERE id = ? AND ((status = 'published') OR (status = 'scheduled' AND scheduled_at <= NOW())) LIMIT 1");
                }
                $stmt->bind_param('i', $id);
                $stmt->execute();
                $res = $stmt->get_result();
                $post = $res ? $res->fetch_assoc() : null;
                $stmt->close();

                if (!$post) {
                    optiscale_json(['success' => false, 'message' => 'Post not found'], 404);
                }
                $post['content'] = optiscale_sanitize_blog_html((string)($post['content'] ?? ''));
                optiscale_json($post);
            }

            if ($isAdmin) {
                $sql = 'SELECT id, title, excerpt, content, author, category, image, status, scheduled_at, created_at AS date, created_at FROM blog_posts ORDER BY created_at DESC';
            } else {
                $sql = "SELECT id, title, excerpt, content, author, category, image, status, scheduled_at, created_at AS date, created_at FROM blog_posts WHERE (status = 'published') OR (status = 'scheduled' AND scheduled_at <= NOW()) ORDER BY created_at DESC";
            }

            $res = $conn->query($sql);
            $posts = [];
            if ($res) {
                while ($row = $res->fetch_assoc()) {
                    $row['content'] = optiscale_sanitize_blog_html((string)($row['content'] ?? ''));
                    $posts[] = $row;
                }
                $res->free();
            }
            optiscale_json($posts);
            break;

        case 'POST':
            optiscale_require_admin_auth($__optiscaleConfig);
            optiscale_require_csrf($__optiscaleConfig);

            $data = optiscale_get_json_body(524288);
            $title    = optiscale_clean_line((string)($data['title'] ?? ''), 255);
            $excerpt  = optiscale_clean_text((string)($data['excerpt'] ?? ''), 1000);
            $content  = optiscale_sanitize_blog_html((string)($data['content'] ?? ''));
            $author   = optiscale_clean_line((string)($data['author'] ?? 'OptiScale Team'), 100);
            $category = optiscale_clean_line((string)($data['category'] ?? 'Web Design'), 50);
            $image    = trim((string)($data['image'] ?? ''));
            $status   = strtolower((string)($data['status'] ?? 'draft'));
            $date     = trim((string)($data['date'] ?? date('Y-m-d')));
            $schedRaw = trim((string)($data['scheduled_at'] ?? ''));

            if ($title === '' || $excerpt === '' || $content === '') {
                optiscale_json(['success' => false, 'message' => 'Title, excerpt, and content are required'], 400);
            }
            if (!in_array($status, $allowedStatuses, true)) {
                $status = 'draft';
            }
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
                $date = date('Y-m-d');
            }
            if (!optiscale_is_safe_image_url($image)) {
                optiscale_json(['success' => false, 'message' => 'Invalid featured image URL'], 400);
            }

            $scheduled_at = null;
            if ($status === 'scheduled' && $schedRaw !== '') {
                $candidate = str_replace('T', ' ', $schedRaw);
                if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $candidate)) {
                    $scheduled_at = strlen($candidate) === 16 ? $candidate . ':00' : $candidate;
                }
            }

            $stmt = $conn->prepare('INSERT INTO blog_posts (title, excerpt, content, author, category, created_at, image, status, scheduled_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $stmt->bind_param('sssssssss', $title, $excerpt, $content, $author, $category, $date, $image, $status, $scheduled_at);
            $stmt->execute();
            $newId = $conn->insert_id;
            $stmt->close();

            optiscale_json(['success' => true, 'id' => $newId], 201);
            break;

        case 'PUT':
            optiscale_require_admin_auth($__optiscaleConfig);
            optiscale_require_csrf($__optiscaleConfig);

            $data = optiscale_get_json_body(524288);
            $id       = isset($data['id']) ? (int)$data['id'] : 0;
            $title    = optiscale_clean_line((string)($data['title'] ?? ''), 255);
            $excerpt  = optiscale_clean_text((string)($data['excerpt'] ?? ''), 1000);
            $content  = optiscale_sanitize_blog_html((string)($data['content'] ?? ''));
            $author   = optiscale_clean_line((string)($data['author'] ?? 'OptiScale Team'), 100);
            $category = optiscale_clean_line((string)($data['category'] ?? 'Web Design'), 50);
            $image    = trim((string)($data['image'] ?? ''));
            $status   = strtolower((string)($data['status'] ?? 'draft'));
            $date     = trim((string)($data['date'] ?? date('Y-m-d')));
            $schedRaw = trim((string)($data['scheduled_at'] ?? ''));

            if ($id <= 0 || $title === '' || $excerpt === '' || $content === '') {
                optiscale_json(['success' => false, 'message' => 'Valid ID, title, excerpt, and content are required'], 400);
            }
            if (!in_array($status, $allowedStatuses, true)) {
                $status = 'draft';
            }
            if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
                $date = date('Y-m-d');
            }
            if (!optiscale_is_safe_image_url($image)) {
                optiscale_json(['success' => false, 'message' => 'Invalid featured image URL'], 400);
            }

            $scheduled_at = null;
            if ($status === 'scheduled' && $schedRaw !== '') {
                $candidate = str_replace('T', ' ', $schedRaw);
                if (preg_match('/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/', $candidate)) {
                    $scheduled_at = strlen($candidate) === 16 ? $candidate . ':00' : $candidate;
                }
            }

            $stmt = $conn->prepare('UPDATE blog_posts SET title=?, excerpt=?, content=?, author=?, category=?, created_at=?, image=?, status=?, scheduled_at=? WHERE id=?');
            $stmt->bind_param('sssssssssi', $title, $excerpt, $content, $author, $category, $date, $image, $status, $scheduled_at, $id);
            $stmt->execute();
            $stmt->close();

            optiscale_json(['success' => true]);
            break;

        case 'DELETE':
            optiscale_require_admin_auth($__optiscaleConfig);
            optiscale_require_csrf($__optiscaleConfig);

            $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
            if ($id <= 0) {
                optiscale_json(['success' => false, 'message' => 'Valid post ID required'], 400);
            }

            $stmt = $conn->prepare('DELETE FROM blog_posts WHERE id = ?');
            $stmt->bind_param('i', $id);
            $stmt->execute();
            $deleted = $stmt->affected_rows > 0;
            $stmt->close();

            optiscale_json(['success' => true, 'deleted' => $deleted]);
            break;

        default:
            optiscale_json(['success' => false, 'message' => 'Method not allowed'], 405);
    }
} catch (Throwable $e) {
    error_log('[OptiScale Blog] ' . $e->getMessage());
    optiscale_json(['success' => false, 'message' => 'Unable to process blog request'], 500);
} finally {
    $conn->close();
}