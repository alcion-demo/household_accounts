import CalendarHeader from '../components/calendar/CalendarHeader'
import CalendarGrid from '../components/calendar/CalendarGrid'
import { useCalendar } from '../hooks/useCalendar'
import { createCalendarDays } from '../utils/calendarUtils'

export default function CalendarPage() {
  const {
    currentMonth,
    weekStart,
    selectedDate,
    setSelectedDate,
    moveMonth,
    toggleWeekStart,
  } = useCalendar()

  const days = createCalendarDays(
    currentMonth.getFullYear(),
    currentMonth.getMonth(),
    weekStart,
  )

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

        <CalendarGrid
          days={days}
          weekStart={weekStart}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        {selectedDate && (
          <div className="selected-date-panel">
            <span>選択した日付</span>
            <strong>{selectedDate}</strong>
            <p>買い物情報の登録機能は次のステップで追加するよ。</p>
          </div>
        )}
      </section>
    </main>
  )
}