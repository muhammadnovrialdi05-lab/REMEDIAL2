<?php

namespace Modules\Lowongan\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\Lowongan\Models\Lowongan;

class LowonganDatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $lowongans = [
            [
                'posisi' => 'Backend Developer',
                'perusahaan' => 'PT Teknologi Nusantara',
                'lokasi_kerja' => 'Bandung',
                'deskripsi' => 'Mengembangkan API dan layanan backend menggunakan Laravel.',
                'gaji' => 8000000,
            ],
            [
                'posisi' => 'Frontend Developer',
                'perusahaan' => 'PT Digital Kreatif',
                'lokasi_kerja' => 'Jakarta',
                'deskripsi' => 'Membangun antarmuka React yang responsif dan mudah digunakan.',
                'gaji' => 7500000,
            ],
            [
                'posisi' => 'Data Analyst',
                'perusahaan' => 'PT Data Indonesia',
                'lokasi_kerja' => 'Bandung',
                'deskripsi' => 'Mengolah data, membuat laporan, dan menyajikan dashboard analitik.',
                'gaji' => 7000000,
            ],
            [
                'posisi' => 'UI/UX Designer',
                'perusahaan' => 'Studio Karya Digital',
                'lokasi_kerja' => 'Yogyakarta',
                'deskripsi' => 'Merancang wireframe, prototipe, dan pengalaman pengguna aplikasi.',
                'gaji' => 6500000,
            ],
            [
                'posisi' => 'IT Support',
                'perusahaan' => 'CV Solusi Mandiri',
                'lokasi_kerja' => 'Surabaya',
                'deskripsi' => 'Melakukan pemeliharaan perangkat, jaringan, dan dukungan teknis.',
                'gaji' => 5500000,
            ],
        ];

        foreach ($lowongans as $lowongan) {
            Lowongan::updateOrCreate(
                [
                    'posisi' => $lowongan['posisi'],
                    'perusahaan' => $lowongan['perusahaan'],
                ],
                $lowongan,
            );
        }
    }
}
