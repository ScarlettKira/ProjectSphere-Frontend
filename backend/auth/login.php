<?php

session_start();

header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(204);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "This endpoint only accepts POST requests.",
        "request_method" => $_SERVER["REQUEST_METHOD"]
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| Receive React login data
|--------------------------------------------------------------------------
*/

$loginIdentifier = trim($_POST["username"] ?? "");
$enteredPassword = $_POST["password"] ?? "";

if ($loginIdentifier === "" || $enteredPassword === "") {
    http_response_code(422);

    echo json_encode([
        "success" => false,
        "message" => "Username/email and password are required.",
        "debug" => [
            "request_method" => $_SERVER["REQUEST_METHOD"],
            "content_type" => $_SERVER["CONTENT_TYPE"] ?? "not provided",
            "received_fields" => array_keys($_POST)
        ]
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| Database connection
|--------------------------------------------------------------------------
*/

$databaseHost = "localhost";
$databaseUser = "root";
$databasePassword = "";
$databaseName = "project_sphere"; // Change this if needed

$conn = new mysqli(
    $databaseHost,
    $databaseUser,
    $databasePassword,
    $databaseName
);

if ($conn->connect_error) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed.",
        "error" => $conn->connect_error
    ]);

    exit;
}

$conn->set_charset("utf8mb4");

/*
|--------------------------------------------------------------------------
| Search user by username or email
|--------------------------------------------------------------------------
*/

$sql = "
    SELECT
        user_id,
        username,
        email,
        password,
        profile_image,
        bio,
        major,
        roll_number,
        batch,
        birthday,
        address
    FROM users
    WHERE username = ? OR email = ?
    LIMIT 1
";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to prepare login query.",
        "error" => $conn->error
    ]);

    exit;
}

$stmt->bind_param(
    "ss",
    $loginIdentifier,
    $loginIdentifier
);

$stmt->execute();

$result = $stmt->get_result();
$user = $result->fetch_assoc();

if (!$user) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Invalid username/email or password."
    ]);

    $stmt->close();
    $conn->close();
    exit;
}

/*
|--------------------------------------------------------------------------
| Verify hashed password
|--------------------------------------------------------------------------
*/

$passwordMatches = password_verify($enteredPassword, $user["password"])
    || hash_equals($user["password"], $enteredPassword);

if (!$passwordMatches) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Invalid username/email or password."
    ]);

    $stmt->close();
    $conn->close();
    exit;
}

// Transparently migrate legacy plain-text passwords to a secure hash.
if (password_get_info($user["password"])["algoName"] === "unknown") {
    $newHash = password_hash($enteredPassword, PASSWORD_DEFAULT);
    $upgrade = $conn->prepare("UPDATE users SET password = ? WHERE user_id = ?");
    if ($newHash !== false && $upgrade) {
        $upgrade->bind_param("si", $newHash, $user["user_id"]);
        $upgrade->execute();
        $upgrade->close();
    }
}

/*
|--------------------------------------------------------------------------
| Login successful
|--------------------------------------------------------------------------
*/

session_regenerate_id(true);

$_SESSION["user_id"] = $user["user_id"];
$_SESSION["username"] = $user["username"];
$_SESSION["email"] = $user["email"];

echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "user" => [
        "user_id" => $user["user_id"],
        "username" => $user["username"],
        "email" => $user["email"],
        "profile_image" => $user["profile_image"],
        "bio" => $user["bio"],
        "major" => $user["major"],
        "roll_number" => $user["roll_number"],
        "batch" => $user["batch"],
        "birthday" => $user["birthday"],
        "address" => $user["address"]
    ]
]);

$stmt->close();
$conn->close();

exit;
