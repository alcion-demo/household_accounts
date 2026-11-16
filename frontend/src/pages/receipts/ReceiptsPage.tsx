import { useEffect, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import axios from 'axios'
import { api } from '../../lib/axios'
import { Icon } from '@iconify/react';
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
  category: 'food' | 'daily' | 'transportation' | 'utility' | 'communication' // ← 追加
  total_amount: number
  note: string | null
  items: ReceiptItem[]
}

export default function ReceiptsPage() {
  const { date } = useParams<{ date: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [successMessage, setSuccessMessage] = useState(
    () => (location.state as { successMessage?: string } | null)?.successMessage ?? '',
  )

  const [receipts, setReceipts] = useState<Receipt[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'food' | 'daily' | 'transportation' | 'utility' | 'communication'>('all') // ← 型を追加


  useEffect(() => {
    const message = (location.state as { successMessage?: string } | null)
      ?.successMessage

    if (message) {
      setSuccessMessage(message)
    }
  }, [location.key])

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

  const filteredReceipts = dailyReceipts.filter((receipt) => {
    if (categoryFilter === 'all') return true
    return receipt.category === categoryFilter
  })

  const handleDelete = async (receipt: Receipt) => {
    const confirmed = window.confirm(
      `レシート「${receipt.store_name || '店舗名未入力'}」と商品明細を削除しますか？\nこの操作は取り消せません。`,
    )

    if (!confirmed) return

    setDeletingId(receipt.id)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await api.delete(`/api/receipts/${receipt.id}`)

      setReceipts((current) =>
        current.filter((item) => item.id !== receipt.id),
      )
      setSuccessMessage('レシートを削除しました。')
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
        <h1>レシート管理</h1>
        <p>{date} の買い物記録</p>
      </header>

      <section className="receipts-card">
        <div className="receipts-toolbar">
          <button
            type="button"
            className="receipts-back-button"
            onClick={() => navigate('/calendar')}
          >
            ← カレンダーに戻る
          </button>
        </div>

        <div className="receipts-add-buttons">
          {/* 2つのボタンを囲むグループ */}
          <div className="receipts-action-buttons-group">
            <button
              type="button"
              className="receipts-add-button"
              onClick={() =>
                navigate(`/receipts/${date}/new?category=food`)
              }
            >
              ＋ 食費を登録
            </button>

            <button
              type="button"
              className="receipts-add-button"
              onClick={() =>
                navigate(`/receipts/${date}/new?category=daily`)
              }
            >
              ＋ 日用品・雑費を登録
            </button>

            <button
              type="button"
              className="receipts-add-button"
              onClick={() =>
                navigate(`/receipts/${date}/new?category=transportation`)
              }
            >
              ＋ 交通費を登録
            </button>

            <button
              type="button"
              className="receipts-add-button"
              onClick={() => navigate(`/receipts/${date}/new?category=utility`)}
            >
              ＋ 光熱費を登録
            </button>

            <button
              type="button"
              className="receipts-add-button"
              onClick={() => navigate(`/receipts/${date}/new?category=communication`)}
            >
              ＋ 通信費を登録
            </button>
          </div>

          {/* フィルター部分は下に配置 */}
          <div className="receipt-filter">
            <label htmlFor="receipt-category-filter">
              表示するレシート
            </label>

            <select
              id="receipt-category-filter"
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value as 'all' | 'food' | 'daily' | 'transportation' | 'utility' | 'communication')
              }
            >
              <option value="all">すべて</option>
              <option value="food">食費のみ</option>
              <option value="daily">日用品・雑費のみ</option>
              <option value="transportation">交通費のみ</option>
              <option value="utility">光熱費のみ</option>         {/* 追加 */}
              <option value="communication">通信費のみ</option>   {/* 追加 */}
            </select>
          </div>
        </div>

        {successMessage && (
          <p className="status-message status-message-success" role="status">
            <Icon icon="lucide:check-circle-2" width={20} height={20} />
            <span>{successMessage}</span>
          </p>
        )}

        {isLoading ? (
          <p>レシートを読み込み中...</p>
        ) : errorMessage ? (
          <p role="alert">{errorMessage}</p>
        ) : filteredReceipts.length === 0 ? (
          <div className="receipts-empty">
            <span className="receipts-empty-icon">🧾</span>
            <h2>レシートはまだありません</h2>
            <p>この日の買い物を記録してみよう。</p>
          </div>
        ) : (

          <div className="receipts-list">

            {filteredReceipts.map((receipt, index) => (

              <div
                className={`receipt-list-item ${receipt.category === 'daily'
                    ? 'receipt-category-daily'
                    : receipt.category === 'transportation'
                      ? 'receipt-category-transportation'
                      : receipt.category === 'utility'
                        ? 'receipt-category-utility'
                        : receipt.category === 'communication'
                          ? 'receipt-category-communication'
                          : 'receipt-category-food'
                  }`}
                key={receipt.id}
              >
                <div className="receipt-list-item-info">
                  <div className="receipt-category-icon" aria-hidden="true">
                    {receipt.category === 'daily' ? (
                      <Icon
                        icon="lucide-lab:bottle-spray"
                        width={28}
                        height={28}
                      />
                    ) : receipt.category === 'transportation' ? (
                      <Icon
                        icon="lucide:train"
                        width={28}
                        height={28}
                      />
                    ) : receipt.category === 'utility' ? (
                      <Icon icon="lucide:flame"
                        width={28}
                        height={28}
                      />
                    ) : receipt.category === 'communication' ? (
                      <Icon icon="lucide:wifi"
                        width={28}
                        height={28}
                      />
                    ) : (
                      <Icon
                        icon="lucide-extended:sandwich-duotone"
                        width={28}
                        height={28}
                      />
                    )}
                  </div>

                  <div className="receipt-list-item-details">
                    <h2>
                      レシート{index + 1}
                      <span className="receipt-category-label">
                        {receipt.category === 'daily'
                          ? '日用品・雑費'
                          : receipt.category === 'transportation'
                            ? '交通費'
                            : receipt.category === 'utility'
                              ? '光熱費'
                              : receipt.category === 'communication'
                                ? '通信費'
                                : '食費'}
                      </span>
                    </h2>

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

                {/* この下の削除ボタンは既存のまま残す */}

                <button
                  type="button"
                  className="receipt-delete-button"
                  aria-label="レシートを削除"
                  disabled={deletingId === receipt.id}
                  onClick={() => handleDelete(receipt)}
                >
                  <Icon
                    icon="lucide:trash-2"
                    width={20}
                    height={20}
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