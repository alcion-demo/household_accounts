<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use App\Models\Receipt;
use App\Models\User;
use App\Services\ReceiptExcelExportService;

class ReceiptExportTest extends TestCase
{
    use RefreshDatabase;
    /**
     * A basic feature test example.
     */
    public function test_example(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    private const EXPORT_URL = '/api/receipts/export/excel';

    private const EXCEL_CONTENT_TYPE =
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    public function test_authenticated_user_can_download_excel(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(self::EXPORT_URL . '?month=2026-10')
            ->assertOk()
            ->assertHeader('content-type', self::EXCEL_CONTENT_TYPE);
    }

    public function test_excel_contains_correct_monthly_totals_and_details(): void
    {
        $user = User::factory()->create();

        $foodReceipt = $this->createReceipt(
            $user,
            '2026-10-10',
            'テストスーパー',
            'food',
            1200
        );

        $foodReceipt->items()->create([
            'product_name' => '牛乳',
            'quantity' => 2,
            'unit_price' => 600,
        ]);

        $dailyReceipt = $this->createReceipt(
            $user,
            '2026-10-20',
            '日用品店',
            'daily',
            300
        );

        $dailyReceipt->items()->create([
            'product_name' => 'スポンジ',
            'quantity' => 1,
            'unit_price' => 300,
        ]);

        // 翌月のデータは出力対象外
        $nextMonthReceipt = $this->createReceipt(
            $user,
            '2026-11-01',
            '翌月の店',
            'food',
            9999
        );

        $nextMonthReceipt->items()->create([
            'product_name' => '翌月の商品',
            'quantity' => 1,
            'unit_price' => 9999,
        ]);

        $service = app(ReceiptExcelExportService::class);
        $spreadsheet = $service->generate($user->id, '2026-10');

        try {
            $sheet = $spreadsheet->getActiveSheet();

            // 月別集計
            $this->assertSame('2026年10月', $sheet->getCell('A2')->getValue());
            $this->assertSame(1200, $sheet->getCell('B4')->getValue());
            $this->assertSame(300, $sheet->getCell('D4')->getValue());
            $this->assertSame(1500, $sheet->getCell('F4')->getValue());

            // 1件目の明細
            $this->assertSame('テストスーパー', $sheet->getCell('C7')->getValue());
            $this->assertSame('牛乳', $sheet->getCell('D7')->getValue());
            $this->assertSame(2, $sheet->getCell('E7')->getValue());
            $this->assertSame(600, $sheet->getCell('F7')->getValue());
            $this->assertSame(1200, $sheet->getCell('G7')->getValue());

            // 明細小計・レシート合計・差額
            $this->assertSame('明細小計', $sheet->getCell('F8')->getValue());
            $this->assertSame(1200, $sheet->getCell('G8')->getValue());

            $this->assertSame('レシート合計', $sheet->getCell('F9')->getValue());
            $this->assertSame(1200, $sheet->getCell('G9')->getValue());

            $this->assertSame('差額', $sheet->getCell('F10')->getValue());
            $this->assertSame(0, $sheet->getCell('G10')->getValue());

            // 翌月のデータは含まれない
            $this->assertNotSame(
                '翌月の店',
                $sheet->getCell('C7')->getValue()
            );
            $this->assertSame(
                1500,
                $sheet->getCell('F4')->getValue()
            );
        } finally {
            $spreadsheet->disconnectWorksheets();
        }
    }

    public function test_excel_does_not_include_another_users_receipts(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $ownReceipt = $this->createReceipt(
            $user,
            '2026-10-10',
            '自分の店',
            'food',
            500
        );

        $ownReceipt->items()->create([
            'product_name' => '自分の商品',
            'quantity' => 1,
            'unit_price' => 500,
        ]);

        $otherReceipt = $this->createReceipt(
            $otherUser,
            '2026-10-11',
            '他人の店',
            'food',
            9000
        );

        $otherReceipt->items()->create([
            'product_name' => '他人の商品',
            'quantity' => 1,
            'unit_price' => 9000,
        ]);

        $service = app(ReceiptExcelExportService::class);
        $spreadsheet = $service->generate($user->id, '2026-10');

        try {
            $sheet = $spreadsheet->getActiveSheet();

            $this->assertSame(500, $sheet->getCell('B4')->getValue());
            $this->assertSame('自分の店', $sheet->getCell('C7')->getValue());
            $this->assertSame('自分の商品', $sheet->getCell('D7')->getValue());
            $this->assertSame(500, $sheet->getCell('F4')->getValue());
        } finally {
            $spreadsheet->disconnectWorksheets();
        }
    }

    public function test_guest_cannot_download_excel(): void
    {
        $this->getJson(self::EXPORT_URL . '?month=2026-10')
            ->assertUnauthorized();
    }

    public function test_invalid_month_is_rejected(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson(self::EXPORT_URL . '?month=2026-13')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['month']);
    }

    private function createReceipt(
        User $user,
        string $date,
        string $storeName,
        string $category,
        int $totalAmount
    ): Receipt {
        return Receipt::create([
            'user_id' => $user->id,
            'purchase_date' => $date,
            'category' => $category,
            'store_name' => $storeName,
            'total_amount' => $totalAmount,
        ]);
    }
}
