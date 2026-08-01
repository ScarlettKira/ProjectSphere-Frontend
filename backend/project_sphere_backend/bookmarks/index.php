<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');
$userId = requireLogin();

$stmt = db()->prepare(
    'SELECT
        p.project_id, p.title, p.tagline, p.description, p.image,
        p.technologies_used, p.created_at,
        c.category_name,
        u.user_id AS owner_id, u.username,
        s.saved_at
     FROM saved_projects s
     JOIN projects p ON p.project_id = s.project_id
     JOIN categories c ON c.category_id = p.category_id
     JOIN users u ON u.user_id = p.user_id
     WHERE s.user_id = ? AND p.status = "public"
     ORDER BY s.saved_at DESC'
);
$stmt->execute([$userId]);

success(['projects' => $stmt->fetchAll()]);
