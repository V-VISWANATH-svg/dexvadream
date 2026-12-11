<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = $_POST;
if (empty($data) && !empty($raw)) {
    $decoded = json_decode($raw, true);
    if (is_array($decoded)) {
        $data = $decoded;
    }
}

$clean = static function (string $key) use ($data): string {
    return trim(strip_tags((string)($data[$key] ?? '')));
};

$firstLast   = trim($clean('firstName') . ' ' . $clean('lastName'));
$name        = $clean('name') ?: $firstLast;
$countryCode = $clean('countryCode') ?: $clean('country_code');
$phone       = $clean('phone');
$email       = $clean('email');
$service     = $clean('service');
$aboutBrand  = $clean('aboutBrand');
$supportMsg  = $clean('supportMsg') ?: $clean('message');
$message     = trim(($aboutBrand !== '' ? "Brand: $aboutBrand\n" : '') . $supportMsg);
$sourcePage  = $clean('page') ?: ($_SERVER['HTTP_REFERER'] ?? 'website');

if ($name === '' || ($email === '' && $phone === '')) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please provide your name and phone or email.']);
    exit;
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Please enter a valid email address.']);
    exit;
}

$storageDir = __DIR__ . DIRECTORY_SEPARATOR . 'storage';
if (!is_dir($storageDir)) {
    @mkdir($storageDir, 0750, true);
}

$csvPath = $storageDir . DIRECTORY_SEPARATOR . 'leads.csv';
$isNew = !file_exists($csvPath);
$fp = @fopen($csvPath, 'ab');
if ($fp) {
    if ($isNew) {
        fputcsv($fp, ['Timestamp', 'Name', 'Country Code', 'Phone', 'Email', 'Service', 'Message', 'Source', 'IP']);
    }
    fputcsv($fp, [
        date('c'),
        $name,
        $countryCode,
        $phone,
        $email,
        $service,
        $message,
        $sourcePage,
        $_SERVER['REMOTE_ADDR'] ?? ''
    ]);
    fclose($fp);
}

$to = 'connect@dexvadream.com';
$subject = 'New Website Enquiry from ' . $name . ($service !== '' ? ' — ' . $service : '');
$body = implode("\n", [
    "New Lead from Dexva Dream Website",
    "---------------------------------",
    "Name: " . $name,
    "Phone: " . trim($countryCode . ' ' . $phone),
    "Email: " . $email,
    "Service: " . $service,
    "Message: " . $message,
    "Source: " . $sourcePage,
    "Submitted: " . date('Y-m-d H:i:s T'),
]);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: Dexva Dream Website <noreply@dexvadream.com>',
];
if ($email !== '') {
    $headers[] = 'Reply-To: ' . $email;
}

$emailed = @mail($to, $subject, $body, implode("\r\n", $headers));

echo json_encode([
    'ok'      => true,
    'saved'   => (bool)$fp,
    'emailed' => (bool)$emailed,
]);
