<?php

namespace Modules\Lamaran\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Modules\Lamaran\Http\Requests\LamaranRequest;
use Modules\Lamaran\Models\Lamaran;
use Modules\Lowongan\Models\Lowongan;

class LamaranController extends Controller
{
    public function index()
    {
        return Inertia::render('Lamaran::index');
    }

    public function data(Request $request)
    {
        $query = Lamaran::with(['lowongan', 'user']);

        if (! $request->user()->isAdmin()) {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json([
            'lamarans' => $query->latest()->get(),
            'lowongans' => Lowongan::latest()->get(['id', 'posisi', 'perusahaan']),
        ]);
    }

    public function store(LamaranRequest $request)
    {
        $validated = $request->validated();
        $cv = $request->file('cv_file');
        $validated['user_id'] = $request->user()->id;
        $validated['cv_file'] = $cv->store('lamaran-cv', 'public');
        $validated['nama_cv'] = $cv->getClientOriginalName();

        $lamaran = Lamaran::create($validated);
        $lamaran->load(['lowongan', 'user']);

        return response()->json(['success' => 'Lamaran berhasil dikirim.', 'lamaran' => $lamaran]);
    }

    public function edit(Request $request, Lamaran $lamaran)
    {
        $this->authorizeOwnerOrAdmin($request, $lamaran);
        return response()->json($lamaran->load('lowongan'));
    }

    public function update(LamaranRequest $request, Lamaran $lamaran)
    {
        $this->authorizeOwnerOrAdmin($request, $lamaran);
        $validated = $request->validated();

        if ($request->hasFile('cv_file')) {
            if ($lamaran->cv_file) {
                Storage::disk('public')->delete($lamaran->cv_file);
            }
            $cv = $request->file('cv_file');
            $validated['cv_file'] = $cv->store('lamaran-cv', 'public');
            $validated['nama_cv'] = $cv->getClientOriginalName();
        }

        $lamaran->update($validated);
        $lamaran->load(['lowongan', 'user']);

        return response()->json(['success' => 'Lamaran berhasil diperbarui.', 'lamaran' => $lamaran]);
    }

    public function destroy(Request $request, Lamaran $lamaran)
    {
        $this->authorizeOwnerOrAdmin($request, $lamaran);
        if ($lamaran->cv_file) {
            Storage::disk('public')->delete($lamaran->cv_file);
        }
        $lamaran->delete();
        return response()->json(['success' => 'Lamaran berhasil dihapus.']);
    }

    private function authorizeOwnerOrAdmin(Request $request, Lamaran $lamaran): void
    {
        if (! $request->user()->isAdmin() && $lamaran->user_id !== $request->user()->id) {
            abort(403);
        }
    }
}
