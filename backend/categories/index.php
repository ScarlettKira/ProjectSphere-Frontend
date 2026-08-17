<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../helpers/response.php';

requireMethod('GET');

$rows = db()->query(
    'SELECT category_id, category_name
     FROM categories
     ORDER BY category_name = "Other" ASC, category_id ASC'
)->fetchAll();

success(['categories' => $rows]);
