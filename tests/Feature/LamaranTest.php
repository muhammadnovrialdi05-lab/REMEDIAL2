<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Lamaran\Models\Lamaran;
use Modules\Lowongan\Models\Lowongan;

test('pelamar dapat mengirim lamaran beserta cv', function () {
    Storage::fake('public');

    $pelamar = User::factory()->create([
        'role' => UserRole::Pelamar,
    ]);

    $lowongan = Lowongan::create([
        'posisi' => 'Backend Developer',
        'perusahaan' => 'PT Teknologi Nusantara',
        'lokasi_kerja' => 'Bandung',
        'deskripsi' => 'Mengembangkan API backend.',
        'gaji' => 8000000,
    ]);

    $this->actingAs($pelamar)
        ->postJson('/lamaran', [
            'lowongan_id' => $lowongan->id,
            'deskripsi_lamaran' => 'Saya memiliki pengalaman Laravel dan MySQL.',
            'cv_file' => UploadedFile::fake()->create('cv-lamaran.pdf', 100, 'application/pdf'),
        ])
        ->assertOk()
        ->assertJson(['success' => 'Lamaran berhasil dikirim.']);

    $lamaran = Lamaran::first();

    expect($lamaran)->not->toBeNull()
        ->and($lamaran->user_id)->toBe($pelamar->id)
        ->and($lamaran->lowongan_id)->toBe($lowongan->id)
        ->and($lamaran->nama_cv)->toBe('cv-lamaran.pdf');

    Storage::disk('public')->assertExists($lamaran->cv_file);
});
