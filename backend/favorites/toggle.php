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

$pdo = db();
$pdo->beginTransaction();
try {
    $insert = $pdo->prepare(
        'INSERT INTO favorited_projects (user_id, project_id) VALUES (?, ?)'
    );
    $insert->execute([$userId, $projectId]);

    $notify = $pdo->prepare(
        "INSERT INTO notifications (recipient_user_id, actor_user_id, project_id, type)
         SELECT recipients.user_id, ?, ?, 'project_like'
         FROM (
             SELECT user_id FROM projects WHERE project_id = ?
             UNION
             SELECT user_id FROM collaborators WHERE project_id = ?
         ) recipients
         WHERE recipients.user_id <> ?"
    );
    $notify->execute([$userId, $projectId, $projectId, $projectId, $userId]);
    $pdo->commit();
} catch (Throwable $error) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $error;
}

success(['favorited' => true], 'Project favorited.', 201);
