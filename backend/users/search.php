<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');
$currentUserId = requireLogin();
$query = trim((string) ($_GET['q'] ?? ''));

if (strlen($query) < 2) {
    success(['users' => []]);
}

$like = '%' . $query . '%';
$stmt = db()->prepare(
    'SELECT user_id, username, email, profile_image
     FROM users
     WHERE user_id <> ? AND (username LIKE ? OR email LIKE ?)
     ORDER BY CASE WHEN username LIKE ? THEN 0 ELSE 1 END, username
     LIMIT 8'
);
$stmt->execute([$currentUserId, $like, $like, $query . '%']);

success(['users' => $stmt->fetchAll()]);
