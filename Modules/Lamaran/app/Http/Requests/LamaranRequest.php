<?php

namespace Modules\Lamaran\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class LamaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'lowongan_id' => ['required', 'integer', 'exists:lowongans,id'],
            'deskripsi_lamaran' => ['required', 'string', 'max:5000'],
        ];

        if ($this->isMethod('post')) {
            $rules['cv_file'] = ['required', 'file', 'mimes:pdf,doc,docx', 'max:2048'];
        } else {
            $rules['cv_file'] = ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:2048'];
        }

        return $rules;
    }
}
