<?php
declare(strict_types=1);

function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function success(array $data = [], string $message = 'Success', int $status = 200): never
{
    jsonResponse([
        'success' => true,
        'message' => $message,
        'data' => $data,
    ], $status);
}

function fail(string $message, int $status = 400, array $errors = []): never
{
    jsonResponse([
        'success' => false,
        'message' => $message,
        'errors' => $errors,
    ], $status);
}

function requireMethod(string ...$methods): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $allowed = array_map('strtoupper', $methods);

    if (!in_array($method, $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        fail('Method not allowed.', 405);
    }
}

function requestData(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (str_contains($contentType, 'application/json')) {
        $raw = file_get_contents('php://input');
        $decoded = json_decode($raw ?: '{}', true);

        if (!is_array($decoded)) {
            fail('Invalid JSON body.', 400);
        }

        return $decoded;
    }

    return $_POST;
}
