<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// Auth routes
Route::group(['prefix' => 'auth'], function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('logout', [AuthController::class, 'logout'])->middleware('auth:api');
    Route::get('me', [AuthController::class, 'me'])->middleware('auth:api');
});

// Student routes
Route::middleware(['auth:api', 'role:student'])->prefix('student')->group(function () {
    Route::get('profile', [\App\Http\Controllers\StudentController::class, 'getProfile']);
    Route::put('profile', [\App\Http\Controllers\StudentController::class, 'updateProfile']);
    Route::get('applications', [\App\Http\Controllers\StudentController::class, 'getApplications']);
    Route::get('notifications', [\App\Http\Controllers\StudentController::class, 'getNotifications']);
    Route::put('notifications/{id}/read', [\App\Http\Controllers\StudentController::class, 'readNotification']);
    Route::put('notifications/read-all', [\App\Http\Controllers\StudentController::class, 'readAllNotifications']);
    Route::delete('notifications/{id}', [\App\Http\Controllers\StudentController::class, 'deleteNotification']);
    Route::delete('notifications', [\App\Http\Controllers\StudentController::class, 'deleteAllNotifications']);
    Route::post('agreements/{id}/sign', [\App\Http\Controllers\StudentController::class, 'signAgreement']);
    Route::get('agreements/{id}', [\App\Http\Controllers\AdminController::class, 'showAgreement']);
    Route::get('agreements/{id}/pdf', [\App\Http\Controllers\AdminController::class, 'generatePdf']);
});

Route::middleware(['auth:api', 'role:student'])->group(function () {
    Route::get('offers', [\App\Http\Controllers\StudentController::class, 'getOffers']);
    Route::get('offers/{id}', [\App\Http\Controllers\StudentController::class, 'getOffer']);
    Route::post('offers/{id}/apply', [\App\Http\Controllers\StudentController::class, 'apply']);
    Route::post('offers/{id}/save', [\App\Http\Controllers\StudentController::class, 'saveOffer']);
    Route::delete('offers/{id}/save', [\App\Http\Controllers\StudentController::class, 'unsaveOffer']);
});

// Company routes
Route::middleware(['auth:api', 'role:company'])->prefix('company')->group(function () {
    Route::get('stats', [\App\Http\Controllers\CompanyController::class, 'getStats']);
    Route::get('profile', [\App\Http\Controllers\CompanyController::class, 'getProfile']);
    Route::put('profile', [\App\Http\Controllers\CompanyController::class, 'updateProfile']);
    Route::get('offers', [\App\Http\Controllers\CompanyController::class, 'getOffers']);
    Route::post('offers', [\App\Http\Controllers\CompanyController::class, 'storeOffer']);
    Route::put('offers/{id}', [\App\Http\Controllers\CompanyController::class, 'updateOffer']);
    Route::delete('offers/{id}', [\App\Http\Controllers\CompanyController::class, 'deleteOffer']);
    Route::get('candidates', [\App\Http\Controllers\CompanyController::class, 'getCandidates']);
    Route::put('candidates/{id}/status', [\App\Http\Controllers\CompanyController::class, 'updateCandidateStatus']);
    Route::put('candidates/{id}/interview', [\App\Http\Controllers\CompanyController::class, 'scheduleInterview']);
    Route::post('agreements/{id}/sign', [\App\Http\Controllers\CompanyController::class, 'signAgreement']);
    Route::get('agreements/{id}', [\App\Http\Controllers\AdminController::class, 'showAgreement']);
    Route::get('agreements/{id}/pdf', [\App\Http\Controllers\AdminController::class, 'generatePdf']); // Reuse admin logic but restricted by role middleware
    Route::get('notifications', [\App\Http\Controllers\CompanyController::class, 'getNotifications']);
    Route::put('notifications/{id}/read', [\App\Http\Controllers\CompanyController::class, 'readNotification']);
    Route::put('notifications/read-all', [\App\Http\Controllers\CompanyController::class, 'readAllNotifications']);
    Route::delete('notifications/{id}', [\App\Http\Controllers\CompanyController::class, 'deleteNotification']);
    Route::delete('notifications', [\App\Http\Controllers\CompanyController::class, 'deleteAllNotifications']);
});

// Admin routes
Route::middleware(['auth:api', 'role:admin'])->prefix('admin')->group(function () {
    Route::get('students', [\App\Http\Controllers\AdminController::class, 'getStudents']);
    Route::get('companies', [\App\Http\Controllers\AdminController::class, 'getCompanies']);
    Route::get('validations', [\App\Http\Controllers\AdminController::class, 'getValidations']);
    Route::get('validations/{id}', [\App\Http\Controllers\AdminController::class, 'showAgreement']);
    Route::put('validations/{id}/status', [\App\Http\Controllers\AdminController::class, 'updateValidationStatus']);
    Route::post('validations/{id}/sign', [\App\Http\Controllers\AdminController::class, 'signAgreement']);
    Route::get('validations/{id}/pdf', [\App\Http\Controllers\AdminController::class, 'generatePdf']);
    Route::get('statistics', [\App\Http\Controllers\AdminController::class, 'getStatistics']);
    Route::post('messages', [\App\Http\Controllers\AdminController::class, 'sendMessage']);
});
