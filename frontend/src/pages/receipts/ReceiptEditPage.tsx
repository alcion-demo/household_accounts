import { useNavigate, useParams } from 'react-router-dom'
import { useReceiptEditForm } from './hooks/useReceiptEditForm'
import ReceiptForm from './components/ReceiptForm'
import '../../App.css'

export default function ReceiptEditPage() {
  const { date, id } = useParams<{ date: string; id: string }>()
  const navigate = useNavigate()
  const form = useReceiptEditForm(id ?? '')

  if (!date || !id || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return (
      <main className="receipts-page">
        <h1>レシート情報を確認できません</h1>
        <button type="button" onClick={() => navigate('/')}>
          カレンダーに戻る
        </button>
      </main>
    )
  }

  if (form.isLoading) {
    return (
      <main className="receipts-page">
        <p>レシートを読み込み中...</p>
      </main>
    )
  }

  if (!form.receipt) {
    return (
      <main className="receipts-page">
        <h1>レシートを表示できません</h1>
        <p role="alert">{form.errorMessage}</p>
        <button
          type="button"
          onClick={() => navigate(`/receipts/${date}`)}
        >
          一覧に戻る
        </button>
      </main>
    )
  }

  async function handleSubmit() {
    const success = await form.submit()

    if (success) {
      navigate(`/receipts/${date}`, {
        replace: true,
        state: { successMessage: 'レシートを更新しました。' },
      })
    }

    return success
  }

  return (
    <main className="receipts-page">
      <header className="receipts-heading">
        <p className="receipts-eyebrow">FOOD EXPENSE MANAGER</p>
        <h1>レシート編集</h1>
        <p>購入日：{form.receipt.purchase_date.slice(0, 10)}</p>
      </header>

      <section className="receipts-card">
        <ReceiptForm
          {...form}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/receipts/${date}`)}
          submitLabel="変更を保存"
        />
      </section>
    </main>
  )
}