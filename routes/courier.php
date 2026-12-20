<?php

use App\Http\Controllers\Courier\Auth\LoginController;
use App\Http\Controllers\Courier\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest:courier')->group(function () {
    Route::get('login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('login', [LoginController::class, 'login'])->name('login.submit');
});

Route::middleware('auth:courier')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('home');
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('logout', [LoginController::class, 'logout'])->name('logout');
});
