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
    'SELECT 1 FROM favorited_projects WHERE user_id = ? AND project_id = ?'
);
$stmt->execute([$userId, $projectId]);

if ($stmt->fetchColumn()) {
    $delete = db()->prepare(
        'DELETE FROM favorited_projects WHERE user_id = ? AND project_id = ?'
    );
    $delete->execute([$userId, $projectId]);
    success(['favorited' => false], 'Favorite removed.');
}

$insert = db()->prepare(
    'INSERT INTO favorited_projects (user_id, project_id) VALUES (?, ?)'
);
$insert->execute([$userId, $projectId]);

success(['favorited' => true], 'Project favorited.', 201);
