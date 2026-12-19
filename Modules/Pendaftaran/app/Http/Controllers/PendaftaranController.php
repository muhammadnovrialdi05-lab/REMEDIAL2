<?php

namespace Modules\Pendaftaran\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Pendaftaran\Http\Requests\LowonganKerjaRequest;
use Modules\Pendaftaran\Models\LowonganKerja;

class PendaftaranController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Pendaftaran::index');
    }

    public function getData(): JsonResponse
    {
        return response()->json(LowonganKerja::latest()->get());
    }

    public function store(LowonganKerjaRequest $request): JsonResponse
    {
        LowonganKerja::create($request->validated());

        return response()->json(['success' => 'Data berhasil disimpan.']);
    }

    public function edit(LowonganKerja $lowonganKerja): JsonResponse
    {
        return response()->json($lowonganKerja);
    }

    public function update(LowonganKerjaRequest $request, LowonganKerja $lowonganKerja): JsonResponse
    {
        $lowonganKerja->update($request->validated());

        return response()->json(['success' => 'Data berhasil diperbarui.']);
    }

    public function destroy(LowonganKerja $lowonganKerja): JsonResponse
    {
        $lowonganKerja->delete();

        return response()->json(['success' => 'Data berhasil dihapus.']);
    }
}
