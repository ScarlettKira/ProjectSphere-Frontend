<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';

requireMethod('POST');
$data = requestData();

$login = trim((string) ($data['login'] ?? $data['username'] ?? $data['email'] ?? ''));
$password = (string) ($data['password'] ?? '');

if ($login === '' || $password === '') {
    fail('Login and password are required.', 422);
}

$stmt = db()->prepare(
    'SELECT user_id, username, email, password, profile_image, bio
     FROM users
     WHERE username = ? OR email = ?
     LIMIT 1'
);
$stmt->execute([$login, $login]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    fail('Invalid username/email or password.', 401);
}

session_regenerate_id(true);
$_SESSION['user_id'] = (int) $user['user_id'];

unset($user['password']);
success($user, 'Login successful.');
