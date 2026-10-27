type DashboardHeaderProps = {
  monthLabel: string
}

export default function DashboardHeader({ monthLabel }: DashboardHeaderProps) {
  return (
    <header className="dashboard-header">
      <div>
        <h1 className="dashboard-title">家計簿ダッシュボード</h1>
        <p className="dashboard-subtitle">
          {monthLabel}の支出状況
        </p>
      </div>
    </header>
  )
}