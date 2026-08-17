<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/upload.php';
require_once __DIR__ . '/../helpers/validation.php';

requireMethod('POST');
$userId = requireLogin();
$data = requestData();

$username = cleanString($data['username'] ?? '');
$email = strtolower(cleanString($data['email'] ?? ''));
$major = cleanString($data['major'] ?? '');
$rollNumber = cleanString($data['roll_number'] ?? '');
$batch = cleanString($data['batch'] ?? '');
$birthday = cleanString($data['birthday'] ?? '');
$address = cleanString($data['address'] ?? '');
$bio = cleanString($data['bio'] ?? '');

$errors = [];
if (strlen($username) < 3 || strlen($username) > 80) $errors['username'] = 'Name must be 3–80 characters.';
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'A valid email is required.';
if ($major === '' || strlen($major) > 120) $errors['major'] = 'Major is required and must be at most 120 characters.';
if ($rollNumber === '' || strlen($rollNumber) > 80) $errors['roll_number'] = 'Roll number is required and must be at most 80 characters.';
if ($batch === '' || strlen($batch) > 255) $errors['batch'] = 'Batch is required and must be at most 255 characters.';
$birthDate = DateTimeImmutable::createFromFormat('!Y-m-d', $birthday);
if (!$birthDate || $birthDate->format('Y-m-d') !== $birthday || $birthDate > new DateTimeImmutable('today')) $errors['birthday'] = 'A valid birthday is required.';
if (strlen($address) > 255) $errors['address'] = 'Address must be at most 255 characters.';
if (strlen($bio) > 5000) $errors['bio'] = 'Description must be at most 5000 characters.';

if ($errors) fail('Validation failed.', 422, $errors);

$stmt = db()->prepare('SELECT username, email FROM users WHERE (username = ? OR email = ?) AND user_id <> ? LIMIT 1');
$stmt->execute([$username, $email, $userId]);
$duplicate = $stmt->fetch();
if ($duplicate) {
    $field = strcasecmp($duplicate['username'], $username) === 0 ? 'username' : 'email';
    fail('That name or email is already used by another account.', 409, [$field => ucfirst($field) . ' is already in use.']);
}

$profileImage = currentUser()['profile_image'] ?? null;
if (isset($_FILES['profile_image']) && ($_FILES['profile_image']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
    $profileImage = uploadImage($_FILES['profile_image'], 'profiles');
}

$stmt = db()->prepare(
    'UPDATE users
     SET username = ?, email = ?, profile_image = ?, bio = ?,
         major = ?, roll_number = ?, batch = ?, birthday = ?, address = ?
     WHERE user_id = ?'
);
$stmt->execute([
    $username, $email, $profileImage, $bio ?: null,
    $major, $rollNumber, $batch, $birthday, $address ?: null, $userId,
]);

$_SESSION['username'] = $username;
$_SESSION['email'] = $email;
success(currentUser() ?? [], 'Profile updated.');
