<?php

namespace Modules\Pendaftaran\Models;

use Illuminate\Database\Eloquent\Model;

class LowonganKerja extends Model
{
    protected $table = 'lowongan_kerja';

    /**
     * @var list<string>
     */
    protected $fillable = [
        'judul_pekerjaan',
        'kategori_pekerjaan',
        'lokasi_pekerjaan',
        'informasi_pekerjaan',
    ];
}
