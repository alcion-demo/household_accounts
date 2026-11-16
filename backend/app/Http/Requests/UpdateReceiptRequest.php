<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateReceiptRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $receiptId = $this->route('id');
        return [
            'purchase_date' => ['required', 'date'],
            'store_name' => ['nullable', 'string', 'max:255'],
            'category' => [
                'sometimes',
                'required',
                Rule::in(['food', 'daily', 'transportation', 'utility', 'communication']), // 追加
            ],
            'total_amount' => ['required', 'integer', 'min:0'],
            'note' => ['nullable', 'string'],

            'items' => ['required', 'array', 'min:1'],

            'items.*.id' => [
                'sometimes',
                'required',
                'integer',
                'distinct',
                Rule::exists('receipt_items', 'id')
                    ->where('receipt_id', $receiptId),
            ],

            'items.*.product_name' => [
                'required',
                'string',
                'max:255',
            ],
            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
            ],
            'items.*.unit_price' => [
                'required',
                'integer',
                'min:1',
            ],
        ];
    }
    public function messages(): array
    {
        return [
            'purchase_date.required' => '購入日は必須です。',
            'purchase_date.date' => '購入日を正しく入力してください。',

            'store_name.string' => '店舗名は文字列で入力してください。',
            'store_name.max' => '店舗名は255文字以内で入力してください。',

            'category.in' => 'カテゴリの値が正しくありません。',

            'total_amount.required' => 'レシートの合計金額は必須です。',
            'total_amount.integer' => '合計金額は整数で入力してください。',
            'total_amount.min' => '合計金額は0円以上で入力してください。',

            'note.string' => 'メモは文字列で入力してください。',

            'items.required' => '明細を1件以上入力してください。',
            'items.array' => '明細の形式が正しくありません。',
            'items.min' => '明細を1件以上入力してください。',

            'items.*.id.required' => '明細IDが正しくありません。',
            'items.*.id.integer' => '明細IDが正しくありません。',
            'items.*.id.distinct' => '同じ明細が重複しています。',
            'items.*.id.exists' => '指定された明細が見つからないか、このレシートに属していません。',

            'items.*.product_name.required' => '商品名は必須です。',
            'items.*.product_name.string' => '商品名は文字列で入力してください。',
            'items.*.product_name.max' => '商品名は255文字以内で入力してください。',

            'items.*.quantity.required' => '数量は必須です。',
            'items.*.quantity.integer' => '数量は整数で入力してください。',
            'items.*.quantity.min' => '数量は1以上で入力してください。',

            'items.*.unit_price.required' => '単価は必須です。',
            'items.*.unit_price.integer' => '単価は整数で入力してください。',
            'items.*.unit_price.min' => '単価は0円以上で入力してください。',
        ];
    }

    public function attributes(): array
    {
        return [
            'purchase_date' => '購入日',
            'store_name' => '店舗名',
            'total_amount' => '合計金額',
            'note' => 'メモ',
            'items' => '明細',
            'items.*.id' => '明細ID',
            'items.*.product_name' => '商品名',
            'items.*.quantity' => '数量',
            'items.*.unit_price' => '単価',
        ];
    }
}
