<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');
$userId = requireLogin();
$data = requestData();

$projectId = (int) ($data['project_id'] ?? 0);
if ($projectId < 1) {
    fail('Valid project id is required.', 422);
}

$stmt = db()->prepare(
    'SELECT save_id FROM saved_projects WHERE user_id = ? AND project_id = ?'
);
$stmt->execute([$userId, $projectId]);
$saveId = $stmt->fetchColumn();

if ($saveId) {
    $delete = db()->prepare('DELETE FROM saved_projects WHERE save_id = ?');
    $delete->execute([$saveId]);
    success(['bookmarked' => false], 'Bookmark removed.');
}

$insert = db()->prepare(
    'INSERT INTO saved_projects (user_id, project_id) VALUES (?, ?)'
);
$insert->execute([$userId, $projectId]);

success(['bookmarked' => true], 'Project bookmarked.', 201);
