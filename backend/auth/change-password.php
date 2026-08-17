<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';

requireMethod('POST');
$userId = requireLogin();
$data = requestData();

$currentPassword = (string) ($data['current_password'] ?? '');
$newPassword = (string) ($data['new_password'] ?? '');
$confirmPassword = (string) ($data['confirm_password'] ?? '');

$errors = [];
if ($currentPassword === '') $errors['current_password'] = 'Current password is required.';
if (strlen($newPassword) < 8) $errors['new_password'] = 'New password must contain at least 8 characters.';
if ($newPassword !== $confirmPassword) $errors['confirm_password'] = 'New password and confirmation password must match.';
if ($currentPassword !== '' && hash_equals($currentPassword, $newPassword)) $errors['new_password'] = 'New password must be different from the current password.';
if ($errors) fail('Validation failed.', 422, $errors);

$stmt = db()->prepare('SELECT password FROM users WHERE user_id = ? LIMIT 1');
$stmt->execute([$userId]);
$storedPassword = $stmt->fetchColumn();

if (!is_string($storedPassword)) fail('Account not found.', 404);

$currentPasswordMatches = password_verify($currentPassword, $storedPassword)
    || hash_equals($storedPassword, $currentPassword);

if (!$currentPasswordMatches) {
    fail('Current password is incorrect.', 422, ['current_password' => 'Current password is incorrect.']);
}

$hash = password_hash($newPassword, PASSWORD_DEFAULT);
if ($hash === false) fail('Unable to secure the new password.', 500);

$update = db()->prepare('UPDATE users SET password = ? WHERE user_id = ?');
$update->execute([$hash, $userId]);

session_regenerate_id(true);
success([], 'Password updated successfully.');
