<?php

namespace Modules\Lamaran\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Modules\Lowongan\Models\Lowongan;

class Lamaran extends Model
{
    protected $fillable = [
        'user_id',
        'lowongan_id',
        'deskripsi_lamaran',
        'cv_file',
        'nama_cv',
    ];

    protected $appends = ['cv_url'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function lowongan(): BelongsTo
    {
        return $this->belongsTo(Lowongan::class);
    }

    public function getCvUrlAttribute(): ?string
    {
        return $this->cv_file ? asset('storage/'.$this->cv_file) : null;
    }
}
