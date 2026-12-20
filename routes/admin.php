<?php

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\Auth\LoginController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\Financial\FinancialAccountController;
use App\Http\Controllers\Admin\Financial\FinancialCategoryController;
use App\Http\Controllers\Admin\Financial\FinancialPeriodController;
use App\Http\Controllers\Admin\Financial\FinancialTransactionController;
use App\Http\Controllers\Admin\MerchantController;
use Illuminate\Support\Facades\Route;

Route::middleware('guest:admin')->group(function () {
    Route::get('login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('login', [LoginController::class, 'login'])->name('login.submit');
});

Route::middleware('auth:admin')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('home');
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('logout', [LoginController::class, 'logout'])->name('logout');

    Route::resource('users', AdminUserController::class)->except(['show']);

    Route::resource('merchants', MerchantController::class)->except(['show']);
    Route::post('merchants/{merchant}/approve', [MerchantController::class, 'approve'])->name('merchants.approve');
    Route::post('merchants/{merchant}/suspend', [MerchantController::class, 'suspend'])->name('merchants.suspend');
    Route::post('merchants/{merchant}/reject', [MerchantController::class, 'reject'])->name('merchants.reject');

    Route::prefix('financial')->name('financial.')->group(function () {
        Route::resource('accounts', FinancialAccountController::class)->except(['show']);
        Route::resource('categories', FinancialCategoryController::class)->except(['show']);

        Route::resource('periods', FinancialPeriodController::class)->except(['show', 'destroy']);
        Route::post('periods/{period}/close', [FinancialPeriodController::class, 'close'])->name('periods.close');
        Route::post('periods/{period}/reopen', [FinancialPeriodController::class, 'reopen'])->name('periods.reopen');
        Route::post('periods/{period}/lock', [FinancialPeriodController::class, 'lock'])->name('periods.lock');

        Route::get('transactions', [FinancialTransactionController::class, 'index'])->name('transactions.index');
        Route::get('transactions/create', [FinancialTransactionController::class, 'create'])->name('transactions.create');
        Route::post('transactions', [FinancialTransactionController::class, 'store'])->name('transactions.store');
        Route::post('transactions/{transaction}/post', [FinancialTransactionController::class, 'post'])->name('transactions.post');
        Route::post('transactions/{transaction}/void', [FinancialTransactionController::class, 'void'])->name('transactions.void');
    });
});
