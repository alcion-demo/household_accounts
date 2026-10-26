import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { api } from '../../lib/axios'
import { TrashIcon } from '@heroicons/react/24/outline'
import '../../App.css'

type ReceiptItem = {
  id: number
  product_name: string
  quantity: number
  unit_price: number
}

type Receipt = {
  id: number
  purchase_date: string
  store_name: string | null
  total_amount: number
  note: string | null
  items: ReceiptItem[]
}

export default function ReceiptsPage() {
  const { date } = useParams<{ date: string }>()
  const navigate = useNavigate()

  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    async function fetchReceipts() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const response = await api.get<Receipt[]>('/api/receipts')

        if (!cancelled) {
          setReceipts(response.data)
        }
      } catch (error: unknown) {
        if (!cancelled) {
          if (axios.isAxiosError(error)) {
            setErrorMessage(
              error.response?.status === 401
                ? 'ログイン状態を確認してください。'
                : 'レシート一覧を取得できませんでした。',
            )
          } else {
            setErrorMessage('レシート一覧を取得できませんでした。')
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    fetchReceipts()



    return () => {
      cancelled = true
    }
  }, [date])

  const dailyReceipts = receipts.filter(
    (receipt) => receipt.purchase_date.slice(0, 10) === date,
  )


  const handleDelete = async (receipt: Receipt) => {
    const confirmed = window.confirm(
      `レシート「${receipt.store_name || '店舗名未入力'}」と商品明細を削除しますか？\nこの操作は取り消せません。`,
    )

    if (!confirmed) return

    setDeletingId(receipt.id)
    setErrorMessage('')

    try {
      await api.delete(`/api/receipts/${receipt.id}`)

      setReceipts((current) =>
        current.filter((item) => item.id !== receipt.id),
      )
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(
          error.response?.status === 401
            ? 'ログイン状態を確認してください。'
            : 'レシートを削除できませんでした。',
        )
      } else {
        setErrorMessage('レシートを削除できませんでした。')
      }
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="receipts-page">
      <header className="receipts-heading">
        <p className="receipts-eyebrow">FOOD EXPENSE MANAGER</p>
        <h1>レシート管理</h1>
        <p>{date} の買い物記録</p>
      </header>

      <section className="receipts-card">
        <div className="receipts-toolbar">
          <button
            type="button"
            className="receipts-back-button"
            onClick={() => navigate('/')}
          >
            ← カレンダーに戻る
          </button>

          <button
            type="button"
            className="receipts-add-button"
            onClick={() => navigate(`/receipts/${date}/new`)}
          >
            ＋ レシートを追加
          </button>
        </div>

        {isLoading ? (
          <p>レシートを読み込み中...</p>
        ) : errorMessage ? (
          <p role="alert">{errorMessage}</p>
        ) : dailyReceipts.length === 0 ? (
          <div className="receipts-empty">
            <span className="receipts-empty-icon">🧾</span>
            <h2>レシートはまだありません</h2>
            <p>この日の買い物を記録してみよう。</p>
          </div>
        ) : (

          <div className="receipts-list">

            {dailyReceipts.map((receipt, index) => (


              <div className="receipt-list-item" key={receipt.id}>
                <div className="receipt-list-item-info">
                  <div className="receipt-list-item-details">
                    <h2>レシート{index + 1}</h2>
                    <p>{receipt.store_name || '店舗名未入力'}</p>
                    <p>
                      {receipt.items
                        .map((item) => item.product_name)
                        .join('、')}
                    </p>
                    {receipt.note && <p>{receipt.note}</p>}
                  </div>

                  <strong>
                    {receipt.total_amount?.toLocaleString('ja-JP') ?? '未入力'}円
                  </strong>

                  <button
                    type="button"
                    className="receipt-edit-arrow"
                    aria-label={`レシート${index + 1}を編集`}
                    onClick={() =>
                      navigate(`/receipts/${date}/${receipt.id}/edit`)
                    }
                  >
                    ››
                  </button>
                </div>

                <button
                  type="button"
                  className="receipt-delete-button"
                  aria-label="レシートを削除"
                  disabled={deletingId === receipt.id}
                  onClick={() => handleDelete(receipt)}
                >
<TrashIcon
  style={{ width: 20, height: 20 }}
  aria-hidden="true"
/>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}