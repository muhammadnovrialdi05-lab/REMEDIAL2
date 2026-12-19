<?php

namespace Modules\Lamaran\Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Modules\Lamaran\Models\Lamaran;
use Modules\Lowongan\Models\Lowongan;

class LamaranDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $pelamar = User::where('email', 'pelamar@example.com')->first();

        if (! $pelamar) {
            return;
        }

        $lamarans = [
            [
                'posisi' => 'Backend Developer',
                'perusahaan' => 'PT Teknologi Nusantara',
                'deskripsi_lamaran' => 'Saya memiliki pengalaman mengembangkan REST API menggunakan Laravel dan MySQL.',
                'nama_cv' => 'CV_Backend_Developer.pdf',
            ],
            [
                'posisi' => 'Frontend Developer',
                'perusahaan' => 'PT Digital Kreatif',
                'deskripsi_lamaran' => 'Saya tertarik pada pengembangan antarmuka React yang responsif dan terstruktur.',
                'nama_cv' => 'CV_Frontend_Developer.pdf',
            ],
            [
                'posisi' => 'Data Analyst',
                'perusahaan' => 'PT Data Indonesia',
                'deskripsi_lamaran' => 'Saya memiliki kemampuan analisis data, SQL, dan penyusunan dashboard.',
                'nama_cv' => 'CV_Data_Analyst.pdf',
            ],
        ];

        foreach ($lamarans as $lamaran) {
            $lowongan = Lowongan::where('posisi', $lamaran['posisi'])
                ->where('perusahaan', $lamaran['perusahaan'])
                ->first();

            if (! $lowongan) {
                continue;
            }

            Lamaran::updateOrCreate(
                [
                    'user_id' => $pelamar->id,
                    'lowongan_id' => $lowongan->id,
                ],
                [
                    'deskripsi_lamaran' => $lamaran['deskripsi_lamaran'],
                    'nama_cv' => $lamaran['nama_cv'],
                    'cv_file' => null,
                ],
            );
        }
    }
}
