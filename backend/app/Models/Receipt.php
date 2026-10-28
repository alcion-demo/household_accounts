<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

#[Fillable(['user_id', 'purchase_date', 'category', 'store_name', 'total_amount', 'note'])]
class Receipt extends Model
{
    protected function casts(): array
    {
        return [
            'purchase_date' => 'date:Y-m-d',
            'total_amount' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(ReceiptItem::class);
    }


    /* レシート一覧取得用
     * Undocumented function
     *
     * @param integer $userId
     * @return void
     */
    public static function getListByUser(int $userId)
    {
        return self::query()
            ->where('user_id', $userId)
            ->with('items')
            ->orderByDesc('purchase_date')
            ->orderBy('id')
            ->get();
    }

    /**
     * ユーザーが所有するレシートを取得
     *
     * @param integer $userId
     * @param integer $receiptId
     * @return self
     */
    public static function findByUser(
        int $userId,
        int $receiptId
    ): self {
        return self::query()
            ->where('user_id', $userId)
            ->with('items')
            ->findOrFail($receiptId);
    }

    /**
     * レシートと明細をまとめて登録
     *
     * @param integer $userId
     * @param array $data
     * @return self
     */
    public static function createWithItems(
        int $userId,
        array $data
    ): self {
        return DB::transaction(function () use ($userId, $data) {
            $receipt = self::create([
                'user_id' => $userId,
                'purchase_date' => $data['purchase_date'],
                'category' => $data['category'] ?? 'food',
                'store_name' => $data['store_name'] ?? null,
                'total_amount' => $data['total_amount'],
                'note' => $data['note'] ?? null,
            ]);

            $receipt->items()->createMany(
                $data['items']
            );

            return $receipt->load('items');
        });
    }

    /**
     * レシート更新
     *
     * @param integer $userId
     * @param integer $receiptId
     * @param array $data
     * @return self
     */
    public static function updateWithItems(
        int $userId,
        int $receiptId,
        array $data
    ): self {
        //データベースの一連の処理を「すべて成功」か「すべてなかったことにする（ロールバック）」
        return DB::transaction(function () use ($userId, $receiptId, $data) {
            $receipt = self::query()
                ->where('user_id', $userId)
                ->findOrFail($receiptId);

            $receipt->update([
                'purchase_date' => $data['purchase_date'],
                'category' => $data['category'] ?? $receipt->category,
                'store_name' => $data['store_name'] ?? null,
                'total_amount' => $data['total_amount'],
                'note' => $data['note'] ?? null,
            ]);

            if (array_key_exists('items', $data)) {
                $receipt->items()->delete();
                $receipt->items()->createMany($data['items']);
            }

            return $receipt->load('items');
        });
    }

    /**
     * ログイン中のユーザーが所有するレシートだけを削除
     *
     * @param integer $userId
     * @param integer $receiptId
     * @return void
     */
    public static function deleteByUser(int $userId, int $receiptId): void
    {
        DB::transaction(function () use ($userId, $receiptId) {
            $receipt = self::query()
                ->where('user_id', $userId)
                ->findOrFail($receiptId);

            $receipt->items()->delete();
            $receipt->delete();
        });
    }
}
