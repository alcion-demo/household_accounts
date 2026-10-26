import type { ReceiptItemInput } from '../types/receipt'

type ItemErrors = {
  product_name?: string
  quantity?: string
  unit_price?: string
}

type Props = {
  item: ReceiptItemInput
  index: number
  errors?: ItemErrors
  onChange: (index: number, changes: Partial<ReceiptItemInput>) => void
  onRemove: (index: number) => void
  canRemove: boolean
}

export default function ReceiptItemRow({
  item,
  index,
  errors,
  onChange,
  onRemove,
  canRemove,
}: Props) {
  return (
    <tr className="receipt-item-row">
      <td className="receipt-item-number">{index + 1}</td>

      <td>
        <div className="receipt-table-field">
          <input
            type="text"
            value={item.product_name}
            maxLength={255}
            aria-label={`No. ${index + 1} 商品名`}
            aria-invalid={Boolean(errors?.product_name)}
            onChange={(event) =>
              onChange(index, { product_name: event.target.value })
            }
          />
          <span className="receipt-field-error" role="alert">
            {errors?.product_name ?? '\u00a0'}
          </span>
        </div>
      </td>

      <td>
        <div className="receipt-table-field">
          <input
            type="number"
            min={1}
            step={1}
            value={item.quantity}
            aria-label={`No. ${index + 1} 数量`}
            aria-invalid={Boolean(errors?.quantity)}
            onChange={(event) =>
              onChange(index, {
                quantity: event.target.value === ''
                  ? 0
                  : Number(event.target.value),
              })
            }
          />
          <span className="receipt-field-error" role="alert">
            {errors?.quantity ?? '\u00a0'}
          </span>
        </div>
      </td>

      <td>
        <div className="receipt-table-field">
          <input
            type="number"
            min={1}
            step={1}
            value={item.unit_price}
            aria-label={`No. ${index + 1} 単価`}
            aria-invalid={Boolean(errors?.unit_price)}
            onChange={(event) =>
              onChange(index, {
                unit_price: event.target.value === ''
                  ? 0
                  : Number(event.target.value),
              })
            }
          />
          <span className="receipt-field-error" role="alert">
            {errors?.unit_price ?? '\u00a0'}
          </span>
        </div>
      </td>


      <td className="receipt-item-subtotal">
        {item.quantity > 0 && item.unit_price > 0
          ? (item.quantity * item.unit_price).toLocaleString('ja-JP')
          : ''}
      </td>


      <td>
        <button
          type="button"
          onClick={() => onRemove(index)}
          disabled={!canRemove}
          aria-label={`No. ${index + 1} の明細を削除`}
        >
          削除
        </button>
      </td>
    </tr>
  )
}