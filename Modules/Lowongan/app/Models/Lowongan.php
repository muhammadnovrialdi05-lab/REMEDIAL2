<?php

namespace Modules\Lowongan\Models;

use Illuminate\Database\Eloquent\Model;

class Lowongan extends Model
{
    protected $fillable = [
        'posisi',
        'perusahaan',
        'lokasi_kerja',
        'deskripsi',
        'gaji',
    ];

    protected function casts(): array
    {
        return [
            'gaji' => 'integer',
        ];
    }
}
