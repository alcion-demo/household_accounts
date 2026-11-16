import type { MonthlySummary } from '../types/dashboard'
import { formatYen } from '../utils/dashboardUtils'

type DashboardSummaryCardsProps = {
  summary: MonthlySummary
}

export default function DashboardSummaryCards({
  summary,
}: DashboardSummaryCardsProps) {
  return (
    <section
      className="dashboard-summary-cards"
      aria-label="月間支出の集計"
    >
      <article className="dashboard-summary-card dashboard-food-card">
        <h2 className="dashboard-summary-label">食費</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.food_total)}
        </p>
      </article>

      <article className="dashboard-summary-card dashboard-daily-card">
        <h2 className="dashboard-summary-label">日用品費</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.daily_total)}
        </p>
      </article>

      <article className="dashboard-summary-card dashboard-transportation-card">
        <h2 className="dashboard-summary-label">交通費（Suica等）</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.transportation_total)}
        </p>
      </article>

      <article className="dashboard-summary-card dashboard-utility-card">
        <h2 className="dashboard-summary-label">光熱費</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.utility_total)}
        </p>
      </article>

      <article className="dashboard-summary-card dashboard-communication-card">
        <h2 className="dashboard-summary-label">通信費</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.communication_total)}
        </p>
      </article>

      <article className="dashboard-summary-card dashboard-total-card">
        <h2 className="dashboard-summary-label">合計</h2>
        <p className="dashboard-summary-amount">
          {formatYen(summary.total)}
        </p>
      </article>
    </section>
  )
}