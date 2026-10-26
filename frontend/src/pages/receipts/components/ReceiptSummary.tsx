type Props = {
  itemSubtotal: number
  totalAmount: number | null
  difference: number | null
}

function formatYen(amount: number) {
  return `${amount.toLocaleString('ja-JP')} 円`
}

export default function ReceiptSummary({
  itemSubtotal,
  totalAmount,
  difference,
}: Props) {
  return (
    <section className="receipt-summary">
      <h2>金額の確認</h2>

      <dl>
        <div>
          <dt>明細小計</dt>
          <dd>{formatYen(itemSubtotal)}</dd>
        </div>

        <div>
          <dt>レシート記載の合計</dt>
          <dd>{totalAmount === null ? '未入力' : formatYen(totalAmount)}</dd>
        </div>

        <div>
          <dt>差額（合計 − 明細小計）</dt>
          <dd>
            {difference === null
              ? '未計算'
              : difference > 0
                ? `+${formatYen(difference)}`
                : difference < 0
                  ? `−${formatYen(Math.abs(difference))}`
                  : formatYen(0)}
          </dd>
        </div>
      </dl>
    </section>
  )
}