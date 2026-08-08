<?php
declare(strict_types=1);

function cleanString(mixed $value): string
{
    return trim((string) $value);
}

function validateUrlOrNull(mixed $value): ?string
{
    $url = cleanString($value);

    if ($url === '') {
        return null;
    }

    return filter_var($url, FILTER_VALIDATE_URL) ? $url : null;
}
