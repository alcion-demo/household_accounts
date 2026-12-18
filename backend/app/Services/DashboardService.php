<?php

namespace App\Services;

use App\Models\Receipt;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardService
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * 月別の支出集計を取得
     *
     * @param integer $userId
     * @param string $month
     * @return array
     */
    public function getMonthlySummary(int $userId, string $month): array
    {
        $targetMonth = Carbon::createFromFormat('!Y-m', $month);
        $startMonth = $targetMonth->copy()->subMonths(5);

        $totals = $this->getCategoryTotals($userId, $targetMonth);

        $monthlyTrends = $this->getMonthlyTrends(
            $userId,
            $startMonth,
            $targetMonth,
        );

        $dailyTrends = $this->getDailyTrends($userId, $targetMonth);

        $foodTotal = $totals['food'];
        $dailyTotal = $totals['daily'];
        $transportationTotal = $totals['transportation']; // 追加
        $utilityTotal = $totals['utility']; // 追加
        $communicationTotal = $totals['communication']; // 追加

        return [
            'month' => $targetMonth->format('Y-m'),
            'food_total' => $foodTotal,
            'daily_total' => $dailyTotal,
            'transportation_total' => $transportationTotal, // 追加
            'utility_total' => $utilityTotal, // 追加
            'communication_total' => $communicationTotal, // 追加
            'total' => $foodTotal + $dailyTotal + $transportationTotal + $utilityTotal + $communicationTotal,
            'monthly_trends' => $monthlyTrends,
            'daily_trends' => $dailyTrends,
        ];
    }

    /**
     * 指定月のカテゴリ別合計を取得
     *
     * @param integer $userId
     * @param Carbon $month
     * @return array
     */
    private function getCategoryTotals(int $userId, Carbon $month): array
    {
        $totals = Receipt::query()
            ->where('user_id', $userId)
            ->whereBetween('purchase_date', [
                $month->toDateString(),
                $month->copy()->endOfMonth()->toDateString(),
            ])
            ->select('category', DB::raw('SUM(total_amount) as total'))
            ->groupBy('category')
            ->pluck('total', 'category');

        return [
            'food' => (int) ($totals['food'] ?? 0),
            'daily' => (int) ($totals['daily'] ?? 0),
            'transportation' => (int) ($totals['transportation'] ?? 0), // 追加
            'utility' => (int) ($totals['utility'] ?? 0), // 追加
            'communication' => (int) ($totals['communication'] ?? 0), // 追加
        ];
    }

    /**
     * 選択月を含む過去6か月の推移を取得
     */
    private function getMonthlyTrends(
        int $userId,
        Carbon $startMonth,
        Carbon $targetMonth,
    ): array {
        $endMonth = $targetMonth->copy()->endOfMonth();

        $monthlyTotals = Receipt::query()
            ->where('user_id', $userId)
            ->whereBetween('purchase_date', [
                $startMonth->toDateString(),
                $endMonth->toDateString(),
            ])
            ->selectRaw(
                "DATE_FORMAT(purchase_date, '%Y-%m') as month,
                category,
                SUM(total_amount) as total"
            )
            ->groupBy('month', 'category')
            ->get()
            ->groupBy('month');

        $trends = [];

        for ($i = 0; $i < 6; $i++) {
            $monthKey = $startMonth->copy()
                ->addMonths($i)
                ->format('Y-m');

            $totals = $monthlyTotals
                ->get($monthKey, collect())
                ->pluck('total', 'category');

            $foodTotal = (int) ($totals['food'] ?? 0);
            $dailyTotal = (int) ($totals['daily'] ?? 0);
            $transportationTotal = (int) ($totals['transportation'] ?? 0);
            $utilityTotal = (int) ($totals['utility'] ?? 0);
            $communicationTotal = (int) ($totals['communication'] ?? 0);

            $trends[] = [
                'month' => $monthKey,
                'food_total' => $foodTotal,
                'daily_total' => $dailyTotal,
                'transportation_total' => $transportationTotal,
                'utility_total' => $utilityTotal,
                'communication_total' => $communicationTotal,
                'total' => $foodTotal
                    + $dailyTotal
                    + $transportationTotal
                    + $utilityTotal
                    + $communicationTotal,
            ];
        }

        return $trends;
    }

    /**
     * 選択月の日別支出推移を取得
     *
     * @param integer $userId
     * @param Carbon $month
     * @return array
     */
    private function getDailyTrends(int $userId, Carbon $month): array
    {
        $dailyTotals = Receipt::query()
            ->where('user_id', $userId)
            ->whereBetween('purchase_date', [
                $month->copy()->startOfMonth()->toDateString(),
                $month->copy()->endOfMonth()->toDateString(),
            ])
            ->selectRaw(
                "DAY(purchase_date) as day,
            category,
            SUM(total_amount) as total"
            )
            ->groupBy('day', 'category')
            ->get()
            ->groupBy('day');

        $trends = [];

        for ($day = 1; $day <= $month->daysInMonth; $day++) {
            $totals = $dailyTotals
                ->get($day, collect())
                ->pluck('total', 'category');

            $trends[] = [
                'day' => $day,
                'food_total' => (int) ($totals['food'] ?? 0),
                'daily_total' => (int) ($totals['daily'] ?? 0),
                'transportation_total' => (int) ($totals['transportation'] ?? 0), // 追加
                'utility_total' => (int) ($totals['utility'] ?? 0), // 追加
                'communication_total' => (int) ($totals['communication'] ?? 0), // 追加
            ];
        }

        return $trends;
    }
}
