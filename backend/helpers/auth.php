<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/response.php';

function currentUserId(): ?int
{
    return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
}

function requireLogin(): int
{
    $userId = currentUserId();

    if ($userId === null) {
        fail('Authentication required.', 401);
    }

    return $userId;
}

function currentUser(): ?array
{
    $userId = currentUserId();

    if ($userId === null) {
        return null;
    }

    $stmt = db()->prepare(
        'SELECT user_id, username, email, profile_image, bio,
                major, roll_number, batch, birthday, address, created_at
         FROM users
         WHERE user_id = ?'
    );
    $stmt->execute([$userId]);

    return $stmt->fetch() ?: null;
}

function ownsProject(int $projectId, int $userId): bool
{
    $stmt = db()->prepare(
        'SELECT 1 FROM projects WHERE project_id = ? AND user_id = ?'
    );
    $stmt->execute([$projectId, $userId]);

    return (bool) $stmt->fetchColumn();
}

function canEditProject(int $projectId, int $userId): bool
{
    if (ownsProject($projectId, $userId)) {
        return true;
    }

    $stmt = db()->prepare(
        'SELECT 1 FROM collaborators WHERE project_id = ? AND user_id = ?'
    );
    $stmt->execute([$projectId, $userId]);

    return (bool) $stmt->fetchColumn();
}
