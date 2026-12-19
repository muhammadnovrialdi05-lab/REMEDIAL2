<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Pendaftaran\Models\LowonganKerja;

beforeEach(function () {
    $this->actingAs(User::factory()->create());
});

function dataLowongan(array $overrides = []): array
{
    return [
        'judul_pekerjaan' => 'Frontend Developer',
        'kategori_pekerjaan' => 'Teknologi Informasi',
        'lokasi_pekerjaan' => 'Jakarta',
        'informasi_pekerjaan' => 'Mengembangkan antarmuka aplikasi web.',
        ...$overrides,
    ];
}

test('the lowongan kerja route renders the module page', function () {
    $this->get('/lowongan-kerja')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Pendaftaran::index', false));
});

test('the old pendaftaran route redirects to lowongan kerja', function () {
    $this->get('/pendaftaran')->assertRedirect('/lowongan-kerja');
});

test('the data endpoint returns job listings as json', function () {
    LowonganKerja::query()->create(dataLowongan());
    LowonganKerja::query()->create(dataLowongan(['judul_pekerjaan' => 'Backend Developer']));

    $this->getJson('/lowongan-kerja/data')
        ->assertOk()
        ->assertJsonCount(2);
});

test('storing an empty job listing returns validation errors', function () {
    $this->postJson('/lowongan-kerja', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['judul_pekerjaan', 'kategori_pekerjaan', 'lokasi_pekerjaan', 'informasi_pekerjaan']);
});

test('a job listing can be created updated and deleted', function () {
    $this->postJson('/lowongan-kerja', dataLowongan())
        ->assertOk()
        ->assertJson(['success' => 'Data berhasil disimpan.']);

    $lowongan = LowonganKerja::query()->firstOrFail();
    $this->assertDatabaseHas('lowongan_kerja', [
        'id' => $lowongan->id,
        'judul_pekerjaan' => 'Frontend Developer',
        'kategori_pekerjaan' => 'Teknologi Informasi',
        'lokasi_pekerjaan' => 'Jakarta',
    ]);

    $this->putJson("/lowongan-kerja/{$lowongan->id}", dataLowongan([
        'judul_pekerjaan' => 'Senior Frontend Developer',
    ]))->assertOk();

    expect($lowongan->fresh()->judul_pekerjaan)->toBe('Senior Frontend Developer');

    $this->deleteJson("/lowongan-kerja/{$lowongan->id}")
        ->assertOk()
        ->assertJson(['success' => 'Data berhasil dihapus.']);

    $this->assertDatabaseMissing('lowongan_kerja', ['id' => $lowongan->id]);
    $this->deleteJson('/lowongan-kerja/999')->assertNotFound();
});
