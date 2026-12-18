import DashboardHeader from './components/DashboardHeader'
import DashboardMonthNavigation from './components/DashboardMonthNavigation'
import DashboardSummaryCards from './components/DashboardSummaryCards'
import DashboardTrendChart from './components/DashboardTrendChart'
import { useDashboard } from './hooks/useDashboard'
import { formatMonth } from './utils/dashboardUtils'
import DashboardSixMonthComparison from './components/DashboardSixMonthComparison'
import DashboardSixMonthTrendLine from './components/DashboardSixMonthTrendLine'
import ExcelExportButton from './components/ExcelExportButton';

import './Dashboard.css'

export default function DashboardPage() {
  const {
    month,
    data,
    isLoading,
    error,
    goToPreviousMonth,
    goToNextMonth,
    goToCurrentMonth,
    refresh,
  } = useDashboard()

  const monthLabel = formatMonth(month)

  return (
    <main className="dashboard-page">
      <DashboardHeader monthLabel={monthLabel} />

      <DashboardMonthNavigation
        monthLabel={monthLabel}
        onPrevious={goToPreviousMonth}
        onNext={goToNextMonth}
        onCurrent={goToCurrentMonth}
      />
      <div className="dashboard-export-section">
        <ExcelExportButton month={month} />
      </div>

      {isLoading ? (
        <p className="dashboard-status" role="status">
          集計データを読み込み中…
        </p>
      ) : error ? (
        <div className="dashboard-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void refresh()}>
            再読み込み
          </button>
        </div>
      ) : data ? (
        <>
          <DashboardSummaryCards summary={data} />
          <DashboardTrendChart trends={data.daily_trends} />
          <DashboardSixMonthComparison
            trends={data.monthly_trends}
          />
          <DashboardSixMonthComparison
            trends={data.monthly_trends}
          />

          <DashboardSixMonthTrendLine
            trends={data.monthly_trends}
          />
        </>
      ) : (
        <p className="dashboard-status">
          表示できるデータがありません。
        </p>
      )}
    </main>
  )
}