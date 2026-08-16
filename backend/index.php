<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers/response.php';

success([
    'app' => 'Project Sphere Backend',
    'version' => '1.0.0',
    'endpoints' => [
        'POST auth/register.php',
        'POST auth/login.php',
        'POST auth/logout.php',
        'GET auth/me.php',
        'POST auth/update.php',
        'GET categories/index.php',
        'GET projects/index.php',
        'GET projects/show.php?id=1',
        'POST projects/create.php',
        'POST projects/update.php',
        'POST projects/delete.php',
        'GET bookmarks/index.php',
        'POST bookmarks/toggle.php',
        'POST favorites/toggle.php',
        'POST collaborators/add.php',
        'POST collaborators/remove.php',
        'GET dashboard/index.php',
    ],
]);
