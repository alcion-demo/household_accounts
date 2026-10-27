import { useCallback, useEffect, useState } from 'react'
import { api } from '../../../lib/axios'
import type { DashboardResponse } from '../types/dashboard'
import {
  getCurrentMonth,
  getPreviousMonth,
  getNextMonth,
} from '../utils/dashboardUtils'

export function useDashboard() {
  // 表示対象の年月
  const [month, setMonth] = useState(getCurrentMonth)

  // APIから取得したダッシュボードデータ
  const [data, setData] = useState<DashboardResponse | null>(null)

  // 読み込み状態
  const [isLoading, setIsLoading] = useState(true)

  // エラーメッセージ
  const [error, setError] = useState<string | null>(null)

  // ダッシュボードデータを取得
  const fetchDashboard = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await api.get<DashboardResponse>('/api/dashboard', {
        params: { month },
      })

      setData(response.data)
    } catch {
      setError('ダッシュボードのデータを取得できませんでした。')
    } finally {
      setIsLoading(false)
    }
  }, [month])

  // 初回表示時と、表示月が変わったときに取得
  useEffect(() => {
    void fetchDashboard()
  }, [fetchDashboard])

  // 前月・次月へ移動
  const goToPreviousMonth = () => {
    setMonth((currentMonth) => getPreviousMonth(currentMonth))
  }

  const goToNextMonth = () => {
    setMonth((currentMonth) => getNextMonth(currentMonth))
  }

  // 現在の月に戻る
  const goToCurrentMonth = () => {
    setMonth(getCurrentMonth())
  }

  return {
    month,
    data,
    isLoading,
    error,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    refresh: fetchDashboard,
  }
}