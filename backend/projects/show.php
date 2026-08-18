<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$projectId = (int) ($_GET['id'] ?? 0);
if ($projectId < 1) {
    fail('Valid project id is required.', 422);
}

$userId = currentUserId();

$sql = "
SELECT
    p.*,
    u.username,
    u.email,
    u.profile_image,
    u.bio,
    c.category_name,
    (SELECT COUNT(*) FROM favorited_projects f WHERE f.project_id = p.project_id) AS favorite_count,
    (SELECT COUNT(*) FROM saved_projects s WHERE s.project_id = p.project_id) AS bookmark_count,
    " . ($userId
        ? "(SELECT COUNT(*) FROM favorited_projects f2 WHERE f2.project_id = p.project_id AND f2.user_id = ?) AS is_favorited,
           (SELECT COUNT(*) FROM saved_projects s2 WHERE s2.project_id = p.project_id AND s2.user_id = ?) AS is_bookmarked"
        : "0 AS is_favorited, 0 AS is_bookmarked") . "
FROM projects p
JOIN users u ON u.user_id = p.user_id
JOIN categories c ON c.category_id = p.category_id
WHERE p.project_id = ?
LIMIT 1
";

$params = $userId ? [$userId, $userId, $projectId] : [$projectId];
$stmt = db()->prepare($sql);
$stmt->execute($params);
$project = $stmt->fetch();

if (!$project) {
    fail('Project not found.', 404);
}

if ($project['status'] === 'private' && (int) $project['user_id'] !== $userId) {
    fail('Project not found.', 404);
}

$collabStmt = db()->prepare(
    'SELECT u.user_id, u.username, u.email, u.profile_image, u.batch, c.role, c.joined_at
     FROM collaborators c
     JOIN users u ON u.user_id = c.user_id
     WHERE c.project_id = ?
     ORDER BY c.joined_at'
);
$collabStmt->execute([$projectId]);

$project['gallery_images'] = $project['gallery_images']
    ? json_decode($project['gallery_images'], true)
    : [];
$project['is_favorited'] = (bool) $project['is_favorited'];
$project['is_bookmarked'] = (bool) $project['is_bookmarked'];
$project['collaborators'] = $collabStmt->fetchAll();

success($project);
