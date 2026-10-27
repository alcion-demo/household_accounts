type DashboardMonthNavigationProps = {
  monthLabel: string
  onPrevious: () => void
  onNext: () => void
  onCurrent: () => void
}

export default function DashboardMonthNavigation({
  monthLabel,
  onPrevious,
  onNext,
  onCurrent,
}: DashboardMonthNavigationProps) {
  return (
    <nav className="dashboard-month-navigation" aria-label="表示月の切り替え">
      <button
        type="button"
        className="dashboard-month-button"
        onClick={onPrevious}
      >
        ← 前月
      </button>

      <h2 className="dashboard-month-label">{monthLabel}</h2>

      <button
        type="button"
        className="dashboard-month-button"
        onClick={onNext}
      >
        次月 →
      </button>

      <button
        type="button"
        className="dashboard-current-month-button"
        onClick={onCurrent}
      >
        今月
      </button>
    </nav>
  )
}