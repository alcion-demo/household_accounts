<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ReceiptController;
use App\Http\Controllers\Api\DashboardController;

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::apiResource('receipts', ReceiptController::class)
        ->parameters(['receipts' => 'id'])
        ->only(['index', 'store', 'show', 'update', 'destroy']);

    Route::get('/dashboard', [DashboardController::class, 'index']);
});
