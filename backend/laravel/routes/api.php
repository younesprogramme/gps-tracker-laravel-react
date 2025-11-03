<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LocationController;

Route::post('/locations', [LocationController::class, 'store']);
Route::post('/locations/bulk', [LocationController::class, 'bulk']);
