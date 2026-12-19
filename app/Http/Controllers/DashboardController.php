<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Lamaran\Models\Lamaran;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        return Inertia::render('dashboard', [
            'totalLowongan' => \Modules\Lowongan\Models\Lowongan::count(),
            'totalLamaran' => $user->isAdmin()
                ? Lamaran::count()
                : Lamaran::where('user_id', $user->id)->count(),
            'totalUsers' => $user->isAdmin() ? User::count() : null,
        ]);
    }
}
