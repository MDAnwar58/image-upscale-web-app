<?php

use App\Http\Controllers\DeepseekController;
use App\Http\Controllers\Tools\MicroStockNicheResearchController;
use App\Http\Controllers\MistralController;
use App\Http\Controllers\Tools\MetadataTagTitleController;
use App\Http\Controllers\Tools\UpscalyController;
use App\Http\Controllers\WelcomeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', [WelcomeController::class, 'index'])->name('home');
Route::get('/tool/upscale', [UpscalyController::class, 'index'])->name('upscale');
Route::get('/tool/metadata-tag-title', [MetadataTagTitleController::class, 'index'])->name('metadata.tag.title');
Route::post('/api/deepseek', [DeepseekController::class, 'store'])->name('deepseek.store');
Route::post('/api/deepseek/image-analyze', [DeepseekController::class, 'analyzeImage'])->name('deepseek.analyze-image')->middleware('increase.upload.limits');
Route::post('/api/deepseek/microstock-trends', [DeepseekController::class, 'analyzeTrends'])->name('deepseek.microstock-trends');
Route::post('/api/mistral/image-analyze', [MistralController::class, 'analyzeImage'])->name('mistral.analyze-image')->middleware('increase.upload.limits');
Route::post('/api/mistral', [MistralController::class, 'store'])->name('mistral.store');
Route::get('/tool/micro-stock-niche-research', [MicroStockNicheResearchController::class, 'index'])->name('micro.stock.niche.research');

Route::prefix('admin')->middleware(['auth', 'role:admin'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('admin/dashboard');
    })->name('admin.dashboard');
});

require __DIR__ . '/settings.php';
