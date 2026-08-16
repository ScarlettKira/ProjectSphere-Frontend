<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/upload.php';
require_once __DIR__ . '/../helpers/validation.php';

requireMethod('POST');
$userId = requireLogin();

$data = $_POST ?: requestData();

$title = cleanString($data['title'] ?? '');
$tagline = cleanString($data['tagline'] ?? '');
$description = cleanString($data['description'] ?? '');
$categoryId = (int) ($data['category_id'] ?? 0);
$technologies = cleanString($data['technologies_used'] ?? '');
$status = cleanString($data['status'] ?? 'public');
$semester = cleanString($data['semester'] ?? '');

$batchStmt = db()->prepare('SELECT batch FROM users WHERE user_id = ?');
$batchStmt->execute([$userId]);
$userBatch = cleanString($batchStmt->fetchColumn() ?: '');
preg_match('/\b(20\d{2})\b/', $userBatch, $batchMatch);
$batchYear = isset($batchMatch[1]) ? (int) $batchMatch[1] : 0;
$semesterCounts = [2018 => 10, 2019 => 10, 2021 => 9, 2022 => 8, 2023 => 6, 2024 => 4, 2025 => 2];

$errors = [];
if ($title === '' || strlen($title) > 180) {
    $errors['title'] = 'Title is required and must be at most 180 characters.';
}
if ($description === '') {
    $errors['description'] = 'Description is required.';
}
if ($categoryId < 1) {
    $errors['category_id'] = 'Category is required.';
}
if (!in_array($status, ['public', 'private'], true)) {
    $errors['status'] = 'Status must be public or private.';
}
if (!isset($semesterCounts[$batchYear])) {
    $errors['batch_year'] = 'Your profile must have a supported batch before uploading a project.';
} elseif (!ctype_digit($semester) || (int) $semester < 1 || (int) $semester > $semesterCounts[$batchYear]) {
    $errors['semester'] = 'Select a valid semester for your batch.';
}

$githubLink = validateUrlOrNull($data['github_link'] ?? null);
$demoLink = validateUrlOrNull($data['demo_link'] ?? null);
$demoVideoUrl = validateUrlOrNull($data['demo_video_url'] ?? null);

if (cleanString($data['github_link'] ?? '') !== '' && !$githubLink) {
    $errors['github_link'] = 'GitHub link is invalid.';
}
if (cleanString($data['demo_link'] ?? '') !== '' && !$demoLink) {
    $errors['demo_link'] = 'Demo link is invalid.';
}
if (cleanString($data['demo_video_url'] ?? '') !== '' && !$demoVideoUrl) {
    $errors['demo_video_url'] = 'Demo video URL is invalid.';
}

if ($errors) {
    fail('Validation failed.', 422, $errors);
}

$categoryStmt = db()->prepare('SELECT 1 FROM categories WHERE category_id = ?');
$categoryStmt->execute([$categoryId]);
if (!$categoryStmt->fetchColumn()) {
    fail('Selected category does not exist.', 422);
}

$thumbnail = null;
if (isset($_FILES['image']) && ($_FILES['image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $thumbnail = uploadImage($_FILES['image'], 'projects');
}

$galleryPaths = [];
if (isset($_FILES['gallery_images']['name']) && is_array($_FILES['gallery_images']['name'])) {
    $count = min(5, count($_FILES['gallery_images']['name']));

    for ($i = 0; $i < $count; $i++) {
        if ($_FILES['gallery_images']['error'][$i] === UPLOAD_ERR_NO_FILE) {
            continue;
        }

        $single = [
            'name' => $_FILES['gallery_images']['name'][$i],
            'type' => $_FILES['gallery_images']['type'][$i],
            'tmp_name' => $_FILES['gallery_images']['tmp_name'][$i],
            'error' => $_FILES['gallery_images']['error'][$i],
            'size' => $_FILES['gallery_images']['size'][$i],
        ];
        $galleryPaths[] = uploadImage($single, 'projects');
    }
}

$stmt = db()->prepare(
    'INSERT INTO projects
    (user_id, category_id, title, tagline, description, technologies_used,
     github_link, demo_link, demo_video_url, image, gallery_images, batch_year, semester, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
);

$stmt->execute([
    $userId,
    $categoryId,
    $title,
    $tagline ?: null,
    $description,
    $technologies ?: null,
    $githubLink,
    $demoLink,
    $demoVideoUrl,
    $thumbnail,
    $galleryPaths ? json_encode($galleryPaths) : null,
    $batchYear,
    (int) $semester,
    $status,
]);

$projectId = (int) db()->lastInsertId();

success(['project_id' => $projectId], 'Project uploaded.', 201);
