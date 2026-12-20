<?php

namespace App\Exceptions;

use App\Contracts\ResponderInterface;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Contracts\Container\Container;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Exceptions\Handler as BaseExceptionHandler;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

class ApiExceptionHandler extends BaseExceptionHandler
{
    public function __construct(Container $container)
    {
        parent::__construct($container);
    }

    public function render($request, Throwable $e)
    {
        if ($request->is('api/*') || $request->expectsJson()) {
            /** @var ResponderInterface $responder */
            $responder = $this->container->make(ResponderInterface::class);

            if ($e instanceof ValidationException) {
                return $responder->validationError($e->errors(), $e->getMessage());
            }

            if ($e instanceof AuthenticationException) {
                return $responder->unauthorized($e->getMessage() ?: 'Unauthenticated');
            }

            if ($e instanceof AuthorizationException) {
                return $responder->forbidden($e->getMessage() ?: 'This action is unauthorized');
            }

            if ($e instanceof ModelNotFoundException || $e instanceof NotFoundHttpException) {
                return $responder->notFound('Resource not found');
            }

            if ($e instanceof HttpExceptionInterface) {
                return $responder->error($e->getMessage() ?: 'HTTP Error', $e->getStatusCode());
            }

            $message = config('app.debug') ? $e->getMessage() : 'Internal server error';

            return $responder->error($message, 500);
        }

        return parent::render($request, $e);
    }
}
