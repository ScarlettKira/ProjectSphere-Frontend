<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/response.php';

function uploadImage(array $file, string $subdirectory = 'projects'): string
{
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        fail('Image upload failed.', 422);
    }

    if (($file['size'] ?? 0) > MAX_UPLOAD_BYTES) {
        fail('Image must be 5 MB or smaller.', 422);
    }

    $tmpName = $file['tmp_name'] ?? '';
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmpName);

    if (!isset(ALLOWED_IMAGE_MIME_TYPES[$mime])) {
        fail('Only JPG, PNG, and WEBP images are allowed.', 422);
    }

    $extension = ALLOWED_IMAGE_MIME_TYPES[$mime];
    $filename = bin2hex(random_bytes(16)) . '.' . $extension;

    $directory = dirname(__DIR__) . '/uploads/' . trim($subdirectory, '/');

    if (!is_dir($directory) && !mkdir($directory, 0775, true) && !is_dir($directory)) {
        fail('Unable to create upload folder.', 500);
    }

    $destination = $directory . '/' . $filename;

    if (!move_uploaded_file($tmpName, $destination)) {
        fail('Unable to save uploaded image.', 500);
    }

    return 'uploads/' . trim($subdirectory, '/') . '/' . $filename;
}
