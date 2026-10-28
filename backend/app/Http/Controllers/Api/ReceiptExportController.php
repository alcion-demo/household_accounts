<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Services\ReceiptExcelExportService;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReceiptExportController extends Controller
{
    public function export(
        Request $request,
        ReceiptExcelExportService $service
    ): BinaryFileResponse {
        $validated = $request->validate([
            'month' => ['required', 'date_format:Y-m'],
        ]);

        $month = $validated['month'];
        $userId = (int) $request->user()->id;

        $spreadsheet = $service->generate($userId, $month);

        $tempPath = tempnam(sys_get_temp_dir(), 'receipt_export_');

        if ($tempPath === false) {
            abort(500, 'Excelファイルを作成できませんでした。');
        }

        try {
            $service->save($spreadsheet, $tempPath);
        } catch (\Throwable $exception) {
            @unlink($tempPath);
            throw $exception;
        } finally {
            $spreadsheet->disconnectWorksheets();
        }

        return response()
            ->download(
                $tempPath,
                "家計簿支出明細_{$month}.xlsx",
                [
                    'Content-Type' =>
                    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                ]
            )
            ->deleteFileAfterSend(true);
    }
}
