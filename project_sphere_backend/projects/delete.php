<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST', 'DELETE');
$userId = requireLogin();
$data = requestData();

$projectId = (int) ($data['project_id'] ?? $_GET['id'] ?? 0);

if ($projectId < 1) {
    fail('Valid project id is required.', 422);
}

if (!ownsProject($projectId, $userId)) {
    fail('Only the project owner can delete it.', 403);
}

$stmt = db()->prepare('DELETE FROM projects WHERE project_id = ?');
$stmt->execute([$projectId]);

success([], 'Project deleted.');
