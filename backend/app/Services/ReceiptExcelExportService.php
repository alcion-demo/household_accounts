<?php

namespace App\Services;

use App\Models\Receipt;
use Illuminate\Support\Carbon;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;

class ReceiptExcelExportService
{
    /**
     * Create a new class instance.
     */
    public function __construct()
    {
        //
    }

    /**
     * 指定月のレシートをExcelファイルとして生成する
     *
     * @param int $userId
     * @param string $month YYYY-MM
     * @return Spreadsheet
     */
    public function generate(int $userId, string $month): Spreadsheet
    {
        $targetMonth = Carbon::createFromFormat('!Y-m', $month);

        $receipts = Receipt::query()
            ->where('user_id', $userId)
            ->whereBetween('purchase_date', [
                $targetMonth->copy()->startOfMonth()->toDateString(),
                $targetMonth->copy()->endOfMonth()->toDateString(),
            ])
            ->with('items')
            ->orderBy('purchase_date')
            ->orderBy('id')
            ->get();

        $spreadsheet = new Spreadsheet();
        $sheet = $spreadsheet->getActiveSheet();
        $sheet->setTitle('支出明細');

        // タイトル
        $sheet->mergeCells('A1:G1');
        $sheet->setCellValue('A1', '家計簿 支出明細');
        $sheet->getStyle('A1')->getFont()->setBold(true)->setSize(16);

        $sheet->mergeCells('A2:G2');
        $sheet->setCellValue(
            'A2',
            $targetMonth->format('Y年m月')
        );

        // 月次集計
        $foodTotal = (int) $receipts
            ->where('category', 'food')
            ->sum('total_amount');

        $dailyTotal = (int) $receipts
            ->where('category', 'daily')
            ->sum('total_amount');

        $transportationTotal = (int) $receipts
            ->where('category', 'transportation')
            ->sum('total_amount'); // 追加

        $utilityTotal = (int) $receipts
            ->where('category', 'utility')
            ->sum('total_amount'); // 追加

        $communicationTotal = (int) $receipts
            ->where('category', 'communication')
            ->sum('total_amount'); // 追加

        $grandTotal = $foodTotal + $dailyTotal + $transportationTotal + $utilityTotal + $communicationTotal;

        // セルへの値の配置（キレイに横へ並べる）
        $sheet->setCellValue('A4', '食費');
        $sheet->setCellValue('B4', $foodTotal);

        $sheet->setCellValue('C4', '日用品費');
        $sheet->setCellValue('D4', $dailyTotal);

        $sheet->setCellValue('E4', '交通費');
        $sheet->setCellValue('F4', $transportationTotal);

        $sheet->setCellValue('G4', '光熱費');
        $sheet->setCellValue('H4', $utilityTotal);

        $sheet->setCellValue('I4', '通信費');
        $sheet->setCellValue('J4', $communicationTotal);

        $sheet->setCellValue('K4', '総支出');
        $sheet->setCellValue('L4', $grandTotal);

        // 明細の見出し
        $headerRow = 6;
        $headers = [
            '購入日',
            'カテゴリ',
            '店名',
            '商品名',
            '数量',
            '単価',
            '明細金額',
        ];

        foreach ($headers as $index => $header) {
            $sheet->setCellValue(
                chr(65 + $index) . $headerRow,
                $header
            );
        }

        $row = $headerRow + 1;

        foreach ($receipts as $receipt) {
            $receiptSubtotal = 0;

            foreach ($receipt->items as $itemIndex => $item) {
                $lineTotal = (int) $item->quantity * (int) $item->unit_price;
                $receiptSubtotal += $lineTotal;

                $sheet->setCellValue("A{$row}", $receipt->purchase_date->format('Y-m-d'));
                $sheet->setCellValue(
                    "B{$row}",
                    match ($receipt->category) {
                        'food' => '食費',
                        'daily' => '日用品費',
                        'transportation' => '交通費', // 追加
                        'utility' => '光熱費',        // 追加
                        'communication' => '通信費',  // 追加
                        default => $receipt->category,
                    }
                );
                $sheet->setCellValue("C{$row}", $receipt->store_name ?? '');
                $sheet->setCellValue("D{$row}", $item->product_name);
                $sheet->setCellValue("E{$row}", (int) $item->quantity);
                $sheet->setCellValue("F{$row}", (int) $item->unit_price);
                $sheet->setCellValue("G{$row}", $lineTotal);

                $row++;
            }

            // 明細小計
            $sheet->setCellValue("F{$row}", '明細小計');
            $sheet->setCellValue("G{$row}", $receiptSubtotal);
            $row++;

            // 登録済みレシート合計
            $sheet->setCellValue("F{$row}", 'レシート合計');
            $sheet->setCellValue("G{$row}", (int) $receipt->total_amount);
            $row++;

            // 差額
            $difference = (int) $receipt->total_amount - $receiptSubtotal;
            $sheet->setCellValue("F{$row}", '差額');
            $sheet->setCellValue("G{$row}", $difference);

            if ($difference !== 0) {
                $sheet->getStyle("F{$row}:G{$row}")
                    ->getFont()
                    ->setBold(true)
                    ->getColor()
                    ->setARGB('FFFF0000');
            }

            $row++;
        }

        // 列幅
        foreach (
            [
                'A' => 13,
                'B' => 14,
                'C' => 22,
                'D' => 28,
                'E' => 10,
                'F' => 14,
                'G' => 16,
            ] as $column => $width
        ) {
            $sheet->getColumnDimension($column)->setWidth($width);
        }

        // 見出しの書式
        $sheet->getStyle("A{$headerRow}:G{$headerRow}")
            ->getFont()
            ->setBold(true);

        $sheet->getStyle("A{$headerRow}:G{$headerRow}")
            ->getFill()
            ->setFillType(Fill::FILL_SOLID)
            ->getStartColor()
            ->setARGB('FFD9EAF7');

        // 金額の桁区切り
        if ($row > $headerRow + 1) {
            $sheet->getStyle("F" . ($headerRow + 1) . ":G" . ($row - 1))
                ->getNumberFormat()
                ->setFormatCode('#,##0;[Red]-#,##0');
        }

        // 表全体の罫線
        $sheet->getStyle("A{$headerRow}:G" . ($row - 1))
            ->getBorders()
            ->getAllBorders()
            ->setBorderStyle(Border::BORDER_THIN);

        // 印刷設定
        $sheet->getPageSetup()
            ->setOrientation(
                \PhpOffice\PhpSpreadsheet\Worksheet\PageSetup::ORIENTATION_LANDSCAPE
            );

        $sheet->getPageSetup()
            ->setPaperSize(
                \PhpOffice\PhpSpreadsheet\Worksheet\PageSetup::PAPERSIZE_A4
            );

        $sheet->getPageSetup()->setFitToWidth(1);
        $sheet->getPageSetup()->setFitToHeight(0);
        $sheet->getPageSetup()->setFitToPage(true);

        $sheet->freezePane('A7');

        return $spreadsheet;
    }

    /**
     * Excelファイルを一時ファイルに保存する
     *
     * @param Spreadsheet $spreadsheet
     * @param string $path
     * @return void
     */
    public function save(Spreadsheet $spreadsheet, string $path): void
    {
        $writer = new Xlsx($spreadsheet);
        $writer->save($path);
    }
}
