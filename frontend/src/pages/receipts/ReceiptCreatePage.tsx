import { useNavigate, useParams } from 'react-router-dom'
import { useReceiptForm } from './hooks/useReceiptForm'
import ReceiptForm from './components/ReceiptForm'
import { useSearchParams } from 'react-router-dom'
import type { ReceiptCategory } from './types/receipt'
import '../../App.css'

export default function ReceiptCreatePage() {
  const { date } = useParams<{ date: string }>()
  const navigate = useNavigate()

  const [searchParams] = useSearchParams()

  const category: ReceiptCategory =
    searchParams.get('category') === 'daily'
      ? 'daily'
      : searchParams.get('category') === 'transportation'
        ? 'transportation'
        : searchParams.get('category') === 'utility'
          ? 'utility'
          : searchParams.get('category') === 'communication'
            ? 'communication'
            : 'food'
  const form = useReceiptForm(date ?? '', category)

  async function handleSubmit() {
    const success = await form.submit()

    if (success) {
      navigate(`/receipts/${date}`, {
        replace: true,
        state: { successMessage: 'レシートを登録しました。' },
      })
    }

    return success
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return (
      <main className="receipts-page">
        <h1>購入日を確認できません</h1>
        <button type="button" onClick={() => navigate('/')}>
          カレンダーに戻る
        </button>
      </main>
    )
  }

  return (
    <main className="receipts-page">
      <header className="receipts-heading">
        <h1>レシート登録</h1>
        <p>購入した商品と金額を入力してください。</p>
      </header>

      <section className="receipts-card">
        <div className="receipt-purchase-date">
          <span>購入日</span>
          <strong>{date}</strong>
          <p>カレンダーで選択した日付です。</p>
        </div>

        <ReceiptForm
          {...form}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/receipts/${date}`)}
        />
      </section>
    </main>
  )
}