<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST', 'DELETE');
$ownerId = requireLogin();
$data = requestData();

$projectId = (int) ($data['project_id'] ?? 0);
$memberId = (int) ($data['user_id'] ?? 0);

if ($projectId < 1 || $memberId < 1) {
    fail('Project id and collaborator user id are required.', 422);
}

if (!ownsProject($projectId, $ownerId)) {
    fail('Only the project owner can remove collaborators.', 403);
}

$stmt = db()->prepare(
    'DELETE FROM collaborators WHERE project_id = ? AND user_id = ?'
);
$stmt->execute([$projectId, $memberId]);

success([], 'Collaborator removed.');
