import type { ReceiptItemInput } from '../types/receipt'
import type { ReceiptItemErrors } from '../hooks/useReceiptForm'
import ReceiptItemRow from './ReceiptItemRow'

type Props = {
  items: ReceiptItemInput[]
  itemErrors: ReceiptItemErrors[]
  onChange: (index: number, changes: Partial<ReceiptItemInput>) => void
  onAdd: () => void
  onRemove: (index: number) => void
}

export default function ReceiptItemsEditor({
  items,
  itemErrors,
  onChange,
  onAdd,
  onRemove,
}: Props) {
  return (
    <section className="receipt-items-editor">
      <div className="receipt-section-heading">
        <h2>購入明細</h2>
        <button type="button" onClick={onAdd}>
          ＋ 明細を追加
        </button>
      </div>

      <div className="receipt-items-table-wrap">
        <table className="receipt-items-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>商品名</th>
              <th>数量</th>
              <th>単価（円）</th>
              <th>小計（円）</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, index) => (
              <ReceiptItemRow
                key={index}
                item={item}
                index={index}
                errors={itemErrors[index]}
                onChange={onChange}
                onRemove={onRemove}
                canRemove={items.length > 1}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}