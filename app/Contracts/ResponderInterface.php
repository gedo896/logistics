<?php

namespace App\Contracts;

use Illuminate\Http\JsonResponse;

interface ResponderInterface
{
    public function success(mixed $data = null, string $message = 'Success', int $status = 200): JsonResponse;

    public function error(string $message = 'Error', int $status = 400, mixed $errors = null): JsonResponse;

    public function notFound(string $message = 'Resource not found'): JsonResponse;

    public function unauthorized(string $message = 'Unauthorized'): JsonResponse;

    public function forbidden(string $message = 'Forbidden'): JsonResponse;

    public function validationError(mixed $errors, string $message = 'Validation failed'): JsonResponse;
}
