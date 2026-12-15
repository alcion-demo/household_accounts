import type { CalendarDay, WeekStart } from './types/calendar'

type Props = {
  days: CalendarDay[]
  weekStart: WeekStart
  selectedDate: string | null
  receiptDates: Set<string>
  onSelectDate: (dateKey: string) => void
}

const sundayLabels = ['日', '月', '火', '水', '木', '金', '土']
const mondayLabels = ['月', '火', '水', '木', '金', '土', '日']

export default function CalendarGrid({
  days,
  weekStart,
  selectedDate,
  receiptDates,
  onSelectDate,
}: Props) {
  const labels = weekStart === 'sunday' ? sundayLabels : mondayLabels

  return (
    <div className="calendar-grid">
      {labels.map((label) => (
        <div
          key={label}
          className={[
            'weekday',
            label === '日' ? 'sunday' : '',
            label === '土' ? 'saturday' : '',
          ].join(' ')}
        >
          {label}
        </div>
      ))}

      {days.map((day) => {
        const hasReceipt = receiptDates.has(day.dateKey)

        return (
          <button
            type="button"
            key={day.dateKey}
            disabled={!day.isCurrentMonth}
            className={[
              'calendar-day',
              !day.isCurrentMonth ? 'outside-month' : '',
              day.isToday ? 'today' : '',
              day.isSunday ? 'sunday' : '',
              day.isSaturday ? 'saturday' : '',
              day.holidayName ? 'holiday' : '',
              hasReceipt ? 'has-receipt' : '',
            ].filter(Boolean).join(' ')}
            onClick={() => onSelectDate(day.dateKey)}
            aria-pressed={selectedDate === day.dateKey}
            aria-label={[
              day.dateKey,
              day.holidayName,
              hasReceipt ? '購入履歴あり' : '',
            ].filter(Boolean).join(' ')}
          >
            <span className="day-number">{day.date.getDate()}</span>

            {day.holidayName && (
              <span className="holiday-name">{day.holidayName}</span>
            )}

            {hasReceipt && (
              <span className="purchase-sticky">
                購入履歴あり
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}