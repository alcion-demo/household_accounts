import type { SubmitEvent } from 'react'
import type { ReceiptItemInput } from '../types/receipt'
import ReceiptItemsEditor from './ReceiptItemsEditor'
import ReceiptSummary from './ReceiptSummary'
import type { ReceiptItemErrors } from '../hooks/useReceiptForm'

type Props = {
  storeName: string
  setStoreName: (value: string) => void
  totalAmount: string
  setTotalAmount: (value: string) => void
  note: string
  setNote: (value: string) => void
  items: ReceiptItemInput[]
  updateItem: (
    index: number,
    changes: Partial<ReceiptItemInput>,
  ) => void
  addItem: () => void
  removeItem: (index: number) => void
  itemSubtotal: number
  difference: number | null
  isSubmitting: boolean
  errorMessage: string
  onSubmit: () => Promise<boolean>
  onCancel: () => void
  itemErrors: ReceiptItemErrors[]
  fieldErrors: Record<string, string>
  submitLabel?: string
}

export default function ReceiptForm({
  storeName,
  setStoreName,
  totalAmount,
  setTotalAmount,
  note,
  setNote,
  items,
  updateItem,
  addItem,
  removeItem,
  itemSubtotal,
  difference,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancel,
  itemErrors,
  fieldErrors,
  submitLabel = 'レシートを登録',
}: Props) {
  const parsedTotal =
    totalAmount.trim() === '' ? null : Number(totalAmount)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    await onSubmit()
  }

  return (
    <form className="receipt-form" onSubmit={handleSubmit} noValidate>
      <section className="receipt-basic-info">
        <h2>レシート情報</h2>

        <label>
          店舗名
          <input
            type="text"
            value={storeName}
            maxLength={255}
            onChange={(event) => setStoreName(event.target.value)}
            placeholder="例：スーパー〇〇"
          />
        </label>

        <label>
          レシート印字合計金額（円）
          <input
            type="number"
            min={0}
            step={1}
            value={totalAmount}
            onChange={(event) => setTotalAmount(event.target.value)}
            placeholder="例：1580"
          />
        </label>
        {fieldErrors.total_amount && (
          <span className="receipt-field-error" role="alert">
            {fieldErrors.total_amount}
          </span>
        )}

        <label>
          メモ
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="メモ（任意）"
            rows={3}
          />
        </label>
      </section>

      <ReceiptItemsEditor
        items={items}
        itemErrors={itemErrors}
        onChange={updateItem}
        onAdd={addItem}
        onRemove={removeItem}
      />

      <ReceiptSummary
        itemSubtotal={itemSubtotal}
        totalAmount={
          parsedTotal !== null &&
            Number.isSafeInteger(parsedTotal) &&
            parsedTotal >= 0
            ? parsedTotal
            : null
        }
        difference={difference}
      />

      {errorMessage && (
        <p className="receipt-form-error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="receipt-form-actions">
        <button
          type="button"
          className="receipts-back-button"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          キャンセル
        </button>

        <button
          type="submit"
          className="receipts-add-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? '保存中…' : submitLabel}
        </button>
      </div>
    </form>
  )
}