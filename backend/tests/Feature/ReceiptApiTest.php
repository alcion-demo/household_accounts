<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\WithFaker;
use Tests\TestCase;
use App\Models\User;
use App\Models\Receipt;
use App\Models\ReceiptItem;

class ReceiptApiTest extends TestCase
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

    public function test_authenticated_user_can_list_own_receipts(): void
    {
        $user = User::factory()->create();

        $receipt = Receipt::create([
            'user_id' => $user->id,
            'purchase_date' => '2026-10-25',
            'store_name' => 'テストスーパー',
            'total_amount' => 1200,
            'note' => 'テスト',
        ]);

        $receipt->items()->create([
            'product_name' => '牛乳',
            'quantity' => 2,
            'unit_price' => 600,
        ]);

        $this->actingAs($user)
            ->getJson('/api/receipts')
            ->assertOk()
            ->assertJsonFragment([
                'store_name' => 'テストスーパー',
                'product_name' => '牛乳',
            ]);
    }

    public function test_user_cannot_view_another_users_receipt(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();

        $receipt = Receipt::create([
            'user_id' => $owner->id,
            'purchase_date' => '2026-10-25',
            'store_name' => '他人のレシート',
            'total_amount' => 1000,
        ]);

        $this->actingAs($otherUser)
            ->getJson("/api/receipts/{$receipt->id}")
            ->assertNotFound();
    }

    public function test_authenticated_user_can_create_receipt_with_items(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/receipts', [
                'purchase_date' => '2026-10-25',
                'store_name' => '登録テスト店',
                'total_amount' => 800,
                'note' => 'テストメモ',
                'items' => [
                    [
                        'product_name' => 'パン',
                        'quantity' => 2,
                        'unit_price' => 400,
                    ],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('store_name', '登録テスト店')
            ->assertJsonPath('items.0.product_name', 'パン');

        $this->assertDatabaseHas('receipts', [
            'user_id' => $user->id,
            'store_name' => '登録テスト店',
            'total_amount' => 800,
        ]);

        $this->assertDatabaseHas('receipt_items', [
            'product_name' => 'パン',
            'quantity' => 2,
            'unit_price' => 400,
        ]);
    }

    public function test_authenticated_user_can_update_own_receipt(): void
    {
        $user = User::factory()->create();
        $receipt = $this->createReceipt($user);

        $this->actingAs($user)
            ->putJson("/api/receipts/{$receipt->id}", [
                'purchase_date' => '2026-10-26',
                'store_name' => '更新後の店',
                'total_amount' => 1500,
                'note' => '更新後メモ',
                'items' => [
                    [
                        'product_name' => 'お米',
                        'quantity' => 1,
                        'unit_price' => 1500,
                    ],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('store_name', '更新後の店')
            ->assertJsonPath('items.0.product_name', 'お米');

        $this->assertDatabaseHas('receipts', [
            'id' => $receipt->id,
            'user_id' => $user->id,
            'store_name' => '更新後の店',
            'total_amount' => 1500,
        ]);

        $this->assertDatabaseHas('receipt_items', [
            'receipt_id' => $receipt->id,
            'product_name' => 'お米',
        ]);
    }

    public function test_user_cannot_update_another_users_receipt(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $receipt = $this->createReceipt($owner);

        $this->actingAs($otherUser)
            ->putJson("/api/receipts/{$receipt->id}", [
                'purchase_date' => '2026-10-26',
                'store_name' => '不正な変更',
                'total_amount' => 999,
                'items' => [
                    [
                        'product_name' => '商品',
                        'quantity' => 1,
                        'unit_price' => 999,
                    ],
                ],
            ])
            ->assertNotFound();
    }

    public function test_authenticated_user_can_delete_own_receipt(): void
    {
        $user = User::factory()->create();
        $receipt = $this->createReceipt($user);

        $receipt->items()->create([
            'product_name' => '削除対象',
            'quantity' => 1,
            'unit_price' => 500,
        ]);

        $this->actingAs($user)
            ->deleteJson("/api/receipts/{$receipt->id}")
            ->assertOk()
            ->assertJson([
                'message' => 'レシートを削除しました。',
            ]);

        $this->assertDatabaseMissing('receipts', [
            'id' => $receipt->id,
        ]);

        $this->assertDatabaseMissing('receipt_items', [
            'receipt_id' => $receipt->id,
        ]);
    }

    public function test_user_cannot_delete_another_users_receipt(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $receipt = $this->createReceipt($owner);

        $this->actingAs($otherUser)
            ->deleteJson("/api/receipts/{$receipt->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('receipts', [
            'id' => $receipt->id,
            'user_id' => $owner->id,
        ]);
    }

    private function createReceipt(User $user): Receipt
    {
        return Receipt::create([
            'user_id' => $user->id,
            'purchase_date' => '2026-10-25',
            'store_name' => 'テストスーパー',
            'total_amount' => 1200,
            'note' => 'テスト',
        ]);
    }


    public function test_receipt_cannot_be_created_with_zero_quantity(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/receipts', [
                'purchase_date' => '2026-10-25',
                'store_name' => 'テストスーパー',
                'total_amount' => 0,
                'items' => [
                    [
                        'product_name' => 'テスト商品',
                        'quantity' => 0,
                        'unit_price' => 100,
                    ],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items.0.quantity']);
    }

    public function test_receipt_cannot_be_created_with_zero_unit_price(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/receipts', [
                'purchase_date' => '2026-10-25',
                'store_name' => 'テストスーパー',
                'total_amount' => 0,
                'items' => [
                    [
                        'product_name' => 'テスト商品',
                        'quantity' => 1,
                        'unit_price' => 0,
                    ],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items.0.unit_price']);
    }

    public function test_receipt_cannot_be_updated_with_zero_unit_price(): void
    {
        $user = User::factory()->create();
        $receipt = $this->createReceipt($user);

        $this->actingAs($user)
            ->putJson("/api/receipts/{$receipt->id}", [
                'purchase_date' => '2026-10-26',
                'store_name' => 'テストスーパー',
                'total_amount' => 100,
                'items' => [
                    [
                        'product_name' => 'テスト商品',
                        'quantity' => 1,
                        'unit_price' => 0,
                    ],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items.0.unit_price']);
    }
}
