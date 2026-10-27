<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\DashboardService;

class DashboardController extends Controller
{
    /**
     * Create a new class instance.
     */
    public function __construct(private DashboardService $dashboardService)
    {
        //
    }
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, DashboardService $dashboardService)
    {
        $validated = $request->validate([
            'month' => ['sometimes', 'required', 'date_format:Y-m'],
        ]);

        $month = $validated['month'] ?? now()->format('Y-m');

        $summary = $dashboardService->getMonthlySummary(
            (int) $request->user()->id,
            $month,
        );

        return response()->json($summary);
    }
}
