<?php

use Illuminate\Support\Facades\Route;
use Modules\Pendaftaran\Http\Controllers\PendaftaranController;

Route::middleware(['auth', 'role:admin,pelamar,user'])->group(function () {
    Route::get('lowongan-kerja', [PendaftaranController::class, 'index'])->name('lowongan-kerja.index');
    Route::get('lowongan-kerja/data', [PendaftaranController::class, 'getData'])->name('lowongan-kerja.data');
    Route::post('lowongan-kerja', [PendaftaranController::class, 'store'])->name('lowongan-kerja.store');
    Route::get('lowongan-kerja/{lowonganKerja}/edit', [PendaftaranController::class, 'edit'])->name('lowongan-kerja.edit');
    Route::put('lowongan-kerja/{lowonganKerja}', [PendaftaranController::class, 'update'])->name('lowongan-kerja.update');
    Route::delete('lowongan-kerja/{lowonganKerja}', [PendaftaranController::class, 'destroy'])->name('lowongan-kerja.destroy');
    Route::redirect('pendaftaran', '/lowongan-kerja', 301);
});
