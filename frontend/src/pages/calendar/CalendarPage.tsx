import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { api } from '../../lib/axios'
import CalendarHeader from './CalendarHeader'
import CalendarGrid from './CalendarGrid'
import { useCalendar } from './hooks/useCalendar'
import { createCalendarDays } from './utils/calendarUtils'

type Receipt = {
  id: number
  purchase_date: string
}

export default function CalendarPage() {
  const {
    currentMonth,
    weekStart,
    selectedDate,
    setSelectedDate,
    moveMonth,
    toggleWeekStart,
  } = useCalendar()

  const [receiptDates, setReceiptDates] = useState<Set<string>>(new Set())
  const [errorMessage, setErrorMessage] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false

    async function fetchReceiptDates() {
      try {
        const response = await api.get<Receipt[]>('/api/receipts')

        if (!cancelled) {
          const dates = new Set(
            response.data.map((receipt) =>
              receipt.purchase_date.slice(0, 10),
            ),
          )

          setReceiptDates(dates)
          setErrorMessage('')
        }
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(
            axios.isAxiosError(error) && error.response?.status === 401
              ? 'ログイン状態を確認してください。'
              : '購入履歴を取得できませんでした。',
          )
        }
      }
    }

    fetchReceiptDates()

    return () => {
      cancelled = true
    }
  }, [])

  const days = createCalendarDays(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    weekStart,
  )

  const handleSelectDate = (date: string) => {
    setSelectedDate(date)
    navigate(`/receipts/${date}`)
  }

  return (
    <main className="calendar-page">
      <div className="page-heading">
        <p className="page-eyebrow">FOOD EXPENSE MANAGER</p>
        <h2>食費カレンダー</h2>
        <p>日々の買い物を記録して、食費を管理しよう。</p>
      </div>

      <section className="calendar-card">
        <CalendarHeader
          currentMonth={currentMonth}
          weekStart={weekStart}
          onMoveMonth={moveMonth}
          onToggleWeekStart={toggleWeekStart}
        />

        {errorMessage && <p role="alert">{errorMessage}</p>}

        <CalendarGrid
          days={days}
          weekStart={weekStart}
          selectedDate={selectedDate}
          receiptDates={receiptDates}
          onSelectDate={handleSelectDate}
        />

        {selectedDate && (
          <div className="selected-date-panel">
            <span>選択した日付</span>
            <strong>{selectedDate}</strong>
          </div>
        )}
      </section>
    </main>
  )
}
