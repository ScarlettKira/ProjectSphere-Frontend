<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/upload.php';
require_once __DIR__ . '/../helpers/validation.php';

requireMethod('POST', 'PUT', 'PATCH');

$userId = requireLogin();
$data = $_POST ?: requestData();
$projectId = (int) ($data['project_id'] ?? $_GET['id'] ?? 0);

if ($projectId < 1) {
    fail('Valid project id is required.', 422);
}

if (!canEditProject($projectId, $userId)) {
    fail('You cannot edit this project.', 403);
}

$stmt = db()->prepare('SELECT * FROM projects WHERE project_id = ?');
$stmt->execute([$projectId]);
$existing = $stmt->fetch();

if (!$existing) {
    fail('Project not found.', 404);
}

$title = cleanString($data['title'] ?? $existing['title']);
$tagline = cleanString($data['tagline'] ?? ($existing['tagline'] ?? ''));
$description = cleanString($data['description'] ?? $existing['description']);
$categoryId = (int) ($data['category_id'] ?? $existing['category_id']);
$technologies = cleanString($data['technologies_used'] ?? ($existing['technologies_used'] ?? ''));
$status = cleanString($data['status'] ?? $existing['status']);

if ($title === '' || strlen($title) > 180 || $description === '') {
    fail('Valid title and description are required.', 422);
}

if (!in_array($status, ['public', 'private'], true)) {
    fail('Status must be public or private.', 422);
}

$githubLink = array_key_exists('github_link', $data)
    ? validateUrlOrNull($data['github_link'])
    : $existing['github_link'];

$demoLink = array_key_exists('demo_link', $data)
    ? validateUrlOrNull($data['demo_link'])
    : $existing['demo_link'];

$demoVideoUrl = array_key_exists('demo_video_url', $data)
    ? validateUrlOrNull($data['demo_video_url'])
    : $existing['demo_video_url'];

$image = $existing['image'];
if (isset($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $image = uploadImage($_FILES['image'], 'projects');
}

$update = db()->prepare(
    'UPDATE projects
     SET category_id = ?, title = ?, tagline = ?, description = ?,
         technologies_used = ?, github_link = ?, demo_link = ?,
         demo_video_url = ?, image = ?, status = ?
     WHERE project_id = ?'
);

$update->execute([
    $categoryId,
    $title,
    $tagline ?: null,
    $description,
    $technologies ?: null,
    $githubLink,
    $demoLink,
    $demoVideoUrl,
    $image,
    $status,
    $projectId,
]);

success(['project_id' => $projectId], 'Project updated.');
