import Holidays from 'date-holidays'
import type { CalendarDay, WeekStart } from '../types/calendar'

const holidays = new Holidays('JP')

// カレンダーの日付計算

export function formatDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function createCalendarDays(
  year: number,
  month: number,
  weekStart: WeekStart,
): CalendarDay[] {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)

  const offset =
    (firstDay.getDay() - (weekStart === 'sunday' ? 0 : 1) + 7) % 7

  const totalDays = Math.ceil((offset + lastDay.getDate()) / 7) * 7
  const todayKey = formatDateKey(new Date())

  return Array.from({ length: totalDays }, (_, index) => {
    const date = new Date(year, month, index - offset + 1)
    const dayOfWeek = date.getDay()
    const holiday = holidays.isHoliday(date)

    return {
      date,
      dateKey: formatDateKey(date),
      isCurrentMonth: date.getMonth() === month,
      isToday: formatDateKey(date) === todayKey,
      isSunday: dayOfWeek === 0,
      isSaturday: dayOfWeek === 6,
      holidayName: holiday
        ? (Array.isArray(holiday) ? holiday[0]?.name : undefined) ?? null
        : null,
    }
  })
}
