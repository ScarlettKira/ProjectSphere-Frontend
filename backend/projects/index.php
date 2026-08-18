<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');

$page = max(1, (int) ($_GET['page'] ?? 1));
$limit = min(50, max(1, (int) ($_GET['limit'] ?? 12)));
$offset = ($page - 1) * $limit;

$search = trim((string) ($_GET['search'] ?? ''));
$categoryId = (int) ($_GET['category_id'] ?? 0);
$ownerId = (int) ($_GET['user_id'] ?? 0);
$currentUserId = currentUserId();

$where = ['p.status = "public"'];
$params = [];

if ($search !== '') {
    $where[] = '(p.title LIKE ? OR p.tagline LIKE ? OR p.description LIKE ? OR p.technologies_used LIKE ?)';
    $like = '%' . $search . '%';
    array_push($params, $like, $like, $like, $like);
}

if ($categoryId > 0) {
    $where[] = 'p.category_id = ?';
    $params[] = $categoryId;
}

if ($ownerId > 0) {
    $where[] = 'p.user_id = ?';
    $params[] = $ownerId;
}

$whereSql = implode(' AND ', $where);

$countStmt = db()->prepare("SELECT COUNT(*) FROM projects p WHERE $whereSql");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$sql = "
SELECT
    p.project_id,
    p.user_id,
    p.category_id,
    p.title,
    p.tagline,
    p.description,
    p.technologies_used,
    p.github_link,
    p.demo_link,
    p.demo_video_url,
    p.image,
    p.gallery_images,
    p.batch_year,
    p.semester,
    p.created_at,
    p.updated_at,
    p.status,
    u.username,
    u.email,
    u.profile_image,
    c.category_name,
    (SELECT COUNT(*) FROM favorited_projects f WHERE f.project_id = p.project_id) AS favorite_count,
    (SELECT COUNT(*) FROM saved_projects s WHERE s.project_id = p.project_id) AS bookmark_count,
    " . ($currentUserId
        ? "(SELECT COUNT(*) FROM favorited_projects f2 WHERE f2.project_id = p.project_id AND f2.user_id = ?) AS is_favorited,
           (SELECT COUNT(*) FROM saved_projects s2 WHERE s2.project_id = p.project_id AND s2.user_id = ?) AS is_bookmarked"
        : "0 AS is_favorited, 0 AS is_bookmarked") . "
FROM projects p
JOIN users u ON u.user_id = p.user_id
JOIN categories c ON c.category_id = p.category_id
WHERE $whereSql
ORDER BY p.created_at DESC
LIMIT $limit OFFSET $offset
";

$listParams = [];
if ($currentUserId) {
    $listParams[] = $currentUserId;
    $listParams[] = $currentUserId;
}
$listParams = array_merge($listParams, $params);

$stmt = db()->prepare($sql);
$stmt->execute($listParams);
$projects = $stmt->fetchAll();

foreach ($projects as &$project) {
    $project['gallery_images'] = $project['gallery_images']
        ? json_decode($project['gallery_images'], true)
        : [];
    $project['is_favorited'] = (bool) $project['is_favorited'];
    $project['is_bookmarked'] = (bool) $project['is_bookmarked'];
}
unset($project);

// Include each collaborator's batch so the client can list a shared project
// under every participating batch, not only under the project owner's batch.
$projectIds = array_map(static fn(array $project): int => (int) $project['project_id'], $projects);
$collaboratorBatches = [];

if ($projectIds) {
    $placeholders = implode(',', array_fill(0, count($projectIds), '?'));
    $collaboratorStmt = db()->prepare(
        "SELECT c.project_id, u.user_id, u.batch, u.email
         FROM collaborators c
         JOIN users u ON u.user_id = c.user_id
         WHERE c.project_id IN ($placeholders)
         ORDER BY c.joined_at"
    );
    $collaboratorStmt->execute($projectIds);

    foreach ($collaboratorStmt->fetchAll() as $collaborator) {
        $collaboratorBatches[(int) $collaborator['project_id']][] = [
            'user_id' => (int) $collaborator['user_id'],
            'batch' => $collaborator['batch'],
            'email' => $collaborator['email'],
        ];
    }
}

foreach ($projects as &$project) {
    $project['collaborator_batches'] = $collaboratorBatches[(int) $project['project_id']] ?? [];
}
unset($project);

success([
    'projects' => $projects,
    'pagination' => [
        'page' => $page,
        'limit' => $limit,
        'total' => $total,
        'pages' => (int) ceil($total / $limit),
    ],
]);
