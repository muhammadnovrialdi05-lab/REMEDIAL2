<?php

namespace Modules\Pendaftaran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LowonganKerjaRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        return [
            'judul_pekerjaan' => ['required', 'string', 'max:255'],
            'kategori_pekerjaan' => ['required', 'string', 'max:100'],
            'lokasi_pekerjaan' => ['required', 'string', 'max:255'],
            'informasi_pekerjaan' => ['required', 'string', 'max:10000'],
        ];
    }

    public function authorize(): bool
    {
        return true;
    }
}
