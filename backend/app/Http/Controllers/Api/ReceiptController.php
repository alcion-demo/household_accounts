<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\StoreReceiptRequest;
use App\Http\Requests\UpdateReceiptRequest;
use App\Models\Receipt;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class ReceiptController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $receipts = Receipt::getListByUser(
            $request->user()->id
        );

        return response()->json($receipts);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreReceiptRequest $request): JsonResponse
    {
        $receipt = Receipt::createWithItems(
            $request->user()->id,
            $request->validated()
        );

        return response()->json($receipt, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $receipt = Receipt::findByUser(
            $request->user()->id,
            $id
        );

        return response()->json($receipt);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateReceiptRequest $request, string $id): JsonResponse
    {
        $receipt = Receipt::updateWithItems(
            $request->user()->id,
            $id,
            $request->validated()
        );

        return response()->json($receipt);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, string $id): JsonResponse
    {
        Receipt::deleteByUser(
            $request->user()->id,
            $id
        );

        return response()->json([
            'message' => 'レシートを削除しました。',
        ]);
    }
}
