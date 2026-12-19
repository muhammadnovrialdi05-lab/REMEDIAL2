<?php

namespace Modules\Lowongan\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Lowongan\Http\Requests\LowonganRequest;
use Modules\Lowongan\Models\Lowongan;

class LowonganController extends Controller
{
    public function index(Request $request): Response
    {
        $lowongans = Lowongan::query()
            ->when($request->string('search')->toString(), function ($query, $search) {
                $query->where('posisi', 'like', "%{$search}%")
                    ->orWhere('perusahaan', 'like', "%{$search}%")
                    ->orWhere('lokasi_kerja', 'like', "%{$search}%");
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Lowongan::index', [
            'lowongans' => $lowongans,
            'filters' => ['search' => $request->string('search')->toString()],
        ]);
    }

    public function data()
    {
        return response()->json(Lowongan::latest()->get());
    }

    public function store(LowonganRequest $request)
    {
        Lowongan::create($request->validated());
        return back()->with('success', 'Lowongan berhasil ditambahkan.');
    }

    public function edit(Lowongan $lowongan)
    {
        return response()->json($lowongan);
    }

    public function update(LowonganRequest $request, Lowongan $lowongan)
    {
        $lowongan->update($request->validated());
        return back()->with('success', 'Lowongan berhasil diperbarui.');
    }

    public function destroy(Lowongan $lowongan)
    {
        $lowongan->delete();
        return back()->with('success', 'Lowongan berhasil dihapus.');
    }
}
