// 月ごとのカテゴリ別集計
export type MonthlySummary = {
  month: string
  food_total: number
  daily_total: number
  transportation_total: number // 追加
  utility_total: number        // 追加
  communication_total: number  // 追加
  total: number
}

// 月別推移の1件分
export type MonthlyTrend = {
  month: string
  food_total: number
  transportation_total: number // 追加
  utility_total: number        // 追加
  communication_total: number  // 追加
  daily_total: number
  total: number
}

// 日別推移の1件分
export type DailyTrend = {
  day: number
  food_total: number
  daily_total: number
  transportation_total: number // 追加
  utility_total: number        // 追加
  communication_total: number  // 追加
}

// ダッシュボードAPIのレスポンス
export type DashboardResponse = MonthlySummary & {
  monthly_trends: MonthlyTrend[]
  daily_trends: DailyTrend[]
}