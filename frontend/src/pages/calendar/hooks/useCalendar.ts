import { useState } from 'react'
import type { WeekStart } from '../types/calendar'

//カレンダーの状態管理
export function useCalendar() {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })

  const [weekStart, setWeekStart] = useState<WeekStart>('sunday')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  function moveMonth(amount: number) {
    setCurrentMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + amount,
          1,
        ),
    )
  }

  function toggleWeekStart() {
    setWeekStart((current) =>
      current === 'sunday' ? 'monday' : 'sunday',
    )
  }

  return {
    currentMonth,
    weekStart,
    selectedDate,
    setSelectedDate,
    moveMonth,
    toggleWeekStart,
  }
}