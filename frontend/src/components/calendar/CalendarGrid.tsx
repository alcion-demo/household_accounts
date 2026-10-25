import type { CalendarDay, WeekStart } from '../../types/calendar'

type Props = {
  days: CalendarDay[]
  weekStart: WeekStart
  selectedDate: string | null
  onSelectDate: (dateKey: string) => void
}

const sundayLabels = ['日', '月', '火', '水', '木', '金', '土']
const mondayLabels = ['月', '火', '水', '木', '金', '土', '日']

export default function CalendarGrid({
  days,
  weekStart,
  selectedDate,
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

      {days.map((day) => (
        <button
          type="button"
          key={day.dateKey}
          className={[
            'calendar-day',
            !day.isCurrentMonth ? 'outside-month' : '',
            day.isToday ? 'today' : '',
            day.isSunday ? 'sunday' : '',
            day.isSaturday ? 'saturday' : '',
            day.holidayName ? 'holiday' : '',
            selectedDate === day.dateKey ? 'selected' : '',
          ].join(' ')}
          onClick={() => onSelectDate(day.dateKey)}
          aria-pressed={selectedDate === day.dateKey}
          aria-label={
            day.holidayName
              ? `${day.dateKey} ${day.holidayName}`
              : day.dateKey
          }
        >
          <span className="day-number">{day.date.getDate()}</span>
          {day.holidayName && (
            <span className="holiday-name">{day.holidayName}</span>
          )}
        </button>
      ))}
    </div>
  )
}