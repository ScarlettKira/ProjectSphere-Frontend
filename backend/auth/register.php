<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';
require_once __DIR__ . '/../helpers/validation.php';

requireMethod('POST');
$data = requestData();

$username = cleanString($data['username'] ?? '');
$email = strtolower(cleanString($data['email'] ?? ''));
$password = (string) ($data['password'] ?? '');

$errors = [];

if (strlen($username) < 3 || strlen($username) > 80) {
    $errors['username'] = 'Username must be 3–80 characters.';
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'A valid email is required.';
}

if (strlen($password) < 8) {
    $errors['password'] = 'Password must contain at least 8 characters.';
}

if ($errors) {
    fail('Validation failed.', 422, $errors);
}

$stmt = db()->prepare(
    'SELECT user_id FROM users WHERE username = ? OR email = ? LIMIT 1'
);
$stmt->execute([$username, $email]);

if ($stmt->fetch()) {
    fail('Username or email already exists.', 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = db()->prepare(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)'
);
$stmt->execute([$username, $email, $hash]);

$userId = (int) db()->lastInsertId();
session_regenerate_id(true);
$_SESSION['user_id'] = $userId;

success([
    'user_id' => $userId,
    'username' => $username,
    'email' => $email,
], 'Account created.', 201);
