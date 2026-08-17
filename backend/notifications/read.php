<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');
$userId = requireLogin();

$stmt = db()->prepare('UPDATE notifications SET is_read = 1 WHERE recipient_user_id = ? AND is_read = 0');
$stmt->execute([$userId]);

success(['updated' => $stmt->rowCount()], 'Notifications marked as read.');
