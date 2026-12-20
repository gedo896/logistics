<?php

namespace App\Providers;

use App\Contracts\ResponderInterface;
use App\Exceptions\ApiExceptionHandler;
use App\Responses\ApiResponder;
use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Support\ServiceProvider;

class APIServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(ResponderInterface::class, ApiResponder::class);
        $this->app->singleton(ExceptionHandler::class, ApiExceptionHandler::class);
    }

    public function boot(): void
    {
        //
    }
}
