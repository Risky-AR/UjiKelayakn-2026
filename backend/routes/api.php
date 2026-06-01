<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\MembershipController;

// Public routes (no auth required)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// Protected routes (JWT auth required)
Route::middleware('auth:api')->group(function () {
    // User routes
    Route::prefix('user')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::get('/profile', [UserController::class, 'profile']);
        Route::get('/transactions', [UserController::class, 'transactions']);
        Route::post('/payment', [TransactionController::class, 'processPayment']);
        Route::get('/membership', [UserController::class, 'membership']);
        Route::get('/download-receipt/{id}', [UserController::class, 'downloadReceipt']);
    });

    // Admin routes (with admin middleware)
    Route::prefix('admin')->middleware('admin')->group(function () {
        Route::get('/dashboard', [AdminController::class, 'dashboard']);
        Route::get('/verify-payments', [AdminController::class, 'verifyPayments']);
        Route::post('/verify-payment/{id}', [AdminController::class, 'verifyPayment']);
        Route::post('/reopen-payment/{id}', [AdminController::class, 'reopenPayment']);
        Route::get('/payment-proof/{id}', [AdminController::class, 'viewPaymentProof']);
        Route::get('/active-members', [AdminController::class, 'activeMembers']);
        Route::get('/inactive-members', [AdminController::class, 'inactiveMembers']);
        Route::delete('/members/{id}', [AdminController::class, 'deleteMember']);
        Route::get('/daily-visits', [AdminController::class, 'dailyVisits']);
        Route::get('/export-transactions', [AdminController::class, 'exportTransactions']);
        Route::get('/export-members', [AdminController::class, 'exportMembers']);
    });

    // General routes
    Route::post('/logout', [AuthController::class, 'logout']);
});

// Guest routes (for landing page, etc.)
Route::get('/about', [UserController::class, 'about']);
