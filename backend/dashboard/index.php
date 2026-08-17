<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');
$userId = requireLogin();

$summaryStmt = db()->prepare(
    'SELECT
        (SELECT COUNT(*) FROM projects) AS total_projects,
        (SELECT COUNT(*) FROM projects
         WHERE YEAR(created_at) = YEAR(CURRENT_DATE)
           AND MONTH(created_at) = MONTH(CURRENT_DATE)) AS projects_this_month,
        (SELECT COUNT(*)
         FROM favorited_projects f
         JOIN projects p ON p.project_id = f.project_id
         WHERE p.user_id = ?) AS total_likes,
        (SELECT COUNT(*)
         FROM favorited_projects f
         JOIN projects p ON p.project_id = f.project_id
         WHERE p.user_id = ?
           AND YEARWEEK(f.favorited_at, 1) = YEARWEEK(CURRENT_DATE, 1)) AS likes_this_week,
        (SELECT COUNT(*) FROM saved_projects WHERE user_id = ?) AS total_bookmarks,
        (SELECT COUNT(*) FROM collaborators WHERE user_id = ?) AS collaboration_count'
);
$summaryStmt->execute([$userId, $userId, $userId, $userId]);
$summary = $summaryStmt->fetch();

$trending = db()->query(
    'SELECT
        p.project_id, p.title, p.tagline, p.image, p.created_at,
        u.username, c.category_name,
        COUNT(f.project_id) AS favorite_count
     FROM projects p
     JOIN users u ON u.user_id = p.user_id
     JOIN categories c ON c.category_id = p.category_id
     LEFT JOIN favorited_projects f ON f.project_id = p.project_id
     WHERE p.status = "public"
     GROUP BY p.project_id
     ORDER BY favorite_count DESC, p.created_at DESC
     LIMIT 6'
)->fetchAll();

$recent = db()->query(
    'SELECT
        p.project_id, p.title, p.tagline, p.image, p.created_at,
        u.username, c.category_name
     FROM projects p
     JOIN users u ON u.user_id = p.user_id
     JOIN categories c ON c.category_id = p.category_id
     WHERE p.status = "public"
     ORDER BY p.created_at DESC
     LIMIT 10'
)->fetchAll();

success([
    'summary' => $summary,
    'trending_projects' => $trending,
    'recent_projects' => $recent,
]);
