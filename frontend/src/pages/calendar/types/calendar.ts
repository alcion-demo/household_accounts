export type WeekStart = 'sunday' | 'monday'

export type CalendarDay = {
  date: Date
  dateKey: string
  isCurrentMonth: boolean
  isToday: boolean
  isSunday: boolean
  isSaturday: boolean
  holidayName: string | null
}
