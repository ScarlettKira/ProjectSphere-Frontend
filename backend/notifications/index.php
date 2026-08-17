<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');
$userId = requireLogin();

$stmt = db()->prepare(
    "SELECT n.notification_id, n.project_id, n.type, n.is_read, n.created_at,
            u.username AS actor_name, p.title AS project_title
     FROM notifications n
     JOIN users u ON u.user_id = n.actor_user_id
     JOIN projects p ON p.project_id = n.project_id
     WHERE n.recipient_user_id = ?
     ORDER BY n.created_at DESC, n.notification_id DESC
     LIMIT 30"
);
$stmt->execute([$userId]);
$notifications = $stmt->fetchAll();

$count = db()->prepare('SELECT COUNT(*) FROM notifications WHERE recipient_user_id = ? AND is_read = 0');
$count->execute([$userId]);

success([
    'notifications' => $notifications,
    'unread_count' => (int) $count->fetchColumn(),
]);
