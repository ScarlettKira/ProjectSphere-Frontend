<?php
declare(strict_types=1);

require_once __DIR__ . '/../helpers/auth.php';

requireMethod('GET');
$user = currentUser();

if (!$user) {
    fail('Not logged in.', 401);
}

success($user);
