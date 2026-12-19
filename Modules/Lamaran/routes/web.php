<?php

use Illuminate\Support\Facades\Route;
use Modules\Lamaran\Http\Controllers\LamaranController;

Route::middleware(['auth'])->group(function () {
    Route::get('/lamaran', [LamaranController::class, 'index'])->name('lamaran.index');
    Route::get('/lamaran/data', [LamaranController::class, 'data'])->name('lamaran.data');
    Route::middleware('role:pelamar')->group(function () {
        Route::post('/lamaran', [LamaranController::class, 'store'])->name('lamaran.store');
        Route::get('/lamaran/{lamaran}/edit', [LamaranController::class, 'edit'])->name('lamaran.edit');
        Route::put('/lamaran/{lamaran}', [LamaranController::class, 'update'])->name('lamaran.update');
    });
    Route::delete('/lamaran/{lamaran}', [LamaranController::class, 'destroy'])->name('lamaran.destroy');
});
