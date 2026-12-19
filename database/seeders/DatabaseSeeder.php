<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Modules\Lamaran\Database\Seeders\LamaranDatabaseSeeder;
use Modules\Lowongan\Database\Seeders\LowonganDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@example.com'],
            [
            'name' => 'Administrator',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'pelamar@example.com'],
            [
                'name' => 'Pelamar',
                'email' => 'pelamar@example.com',
                'password' => Hash::make('password'),
                'role' => 'pelamar',
            ]
        );

        $this->call([
            LowonganDatabaseSeeder::class,
            LamaranDatabaseSeeder::class,
        ]);
    }
}
