<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');
$ownerId = requireLogin();
$data = requestData();

$projectId = (int) ($data['project_id'] ?? 0);
$member = trim((string) ($data['member'] ?? ''));
$role = trim((string) ($data['role'] ?? 'Member'));

if ($projectId < 1 || $member === '') {
    fail('Project id and member username/email are required.', 422);
}

if (!ownsProject($projectId, $ownerId)) {
    fail('Only the project owner can add collaborators.', 403);
}

$stmt = db()->prepare(
    'SELECT user_id FROM users WHERE username = ? OR email = ? LIMIT 1'
);
$stmt->execute([$member, $member]);
$memberId = (int) ($stmt->fetchColumn() ?: 0);

if ($memberId < 1) {
    fail('User not found.', 404);
}

if ($memberId === $ownerId) {
    fail('Project owner does not need to be added as a collaborator.', 422);
}

$insert = db()->prepare(
    'INSERT INTO collaborators (user_id, project_id, role)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE role = VALUES(role)'
);
$insert->execute([$memberId, $projectId, $role ?: 'Member']);

success([
    'user_id' => $memberId,
    'project_id' => $projectId,
    'role' => $role ?: 'Member',
], 'Collaborator added.', 201);
