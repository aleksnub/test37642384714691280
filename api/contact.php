<?php

header('Content-Type: application/json; charset=UTF-8');

function jsonResponse(bool $ok, string $message, int $status = 200): void
{
    http_response_code($status);

    echo json_encode([
        'ok' => $ok,
        'message' => $message
    ], JSON_UNESCAPED_UNICODE);

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Метод не поддерживается. Используйте POST.', 405);
}

$name = trim($_POST['name'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$email = trim($_POST['email'] ?? '');
$message = trim($_POST['message'] ?? '');

if (
    mb_strlen($name) < 2 ||
    mb_strlen($phone) < 6 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    mb_strlen($message) < 10
) {
    jsonResponse(false, 'Некорректные данные формы.', 422);
}

$ownerEmail = 'owner@example.com';

$ownerSubject = 'Новая заявка с сайта';

$ownerMessage = <<<TEXT
Имя: {$name}

Телефон: {$phone}

Email: {$email}

Комментарий:
{$message}
TEXT;

$userSubject = 'Копия вашей заявки';

$userMessage = <<<TEXT
Здравствуйте, {$name}!

Ваше сообщение успешно отправлено.

Мы получили следующие данные:

Имя: {$name}
Телефон: {$phone}
Email: {$email}

Комментарий:
{$message}

Спасибо за обращение.
TEXT;

$headers = [
    'MIME-Version: 1.0',
    'Content-type: text/plain; charset=UTF-8',
    'From: Developer Landing <no-reply@example.com>',
    'Reply-To: ' . $email
];

$headersString = implode("\r\n", $headers);

$isLocal =
    $_SERVER['SERVER_NAME'] === 'localhost' ||
    $_SERVER['SERVER_NAME'] === '127.0.0.1';

$ownerSent = true;
$userSent = true;

if (!$isLocal) {
    $ownerSent = mail(
        $ownerEmail,
        $ownerSubject,
        $ownerMessage,
        $headersString
    );

    $userSent = mail(
        $email,
        $userSubject,
        $userMessage,
        $headersString
    );
}

if (!$ownerSent || !$userSent) {
    jsonResponse(
        false,
        'Не удалось отправить письмо. Проверьте настройки SMTP/mail().',
        500
    );
}

jsonResponse(
    true,
    $isLocal
        ? 'Форма успешно работает. Локально отправка писем имитируется.'
        : 'Сообщение успешно отправлено.'
);