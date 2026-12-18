
import { useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import type { ChartOptions } from 'chart.js'
import type { MonthlyTrend } from '../types/dashboard'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
)

type DashboardSixMonthTrendLineProps = {
  trends: MonthlyTrend[]
}

export default function DashboardSixMonthTrendLine({
  trends,
}: DashboardSixMonthTrendLineProps) {
  const [isOpen, setIsOpen] = useState(false)

  const chartData = {
    labels: trends.map((trend) => {
      const [, month] = trend.month.split('-')
      return `${Number(month)}月`
    }),
    datasets: [
      {
        label: '食費',
        data: trends.map((trend) => trend.food_total),
        borderColor: '#f97316',
        backgroundColor: '#f97316',
        tension: 0.3,
      },
      {
        label: '日用品費',
        data: trends.map((trend) => trend.daily_total),
        borderColor: '#0ea5e9',
        backgroundColor: '#0ea5e9',
        tension: 0.3,
      },
      {
        label: '交通費',
        data: trends.map((trend) => trend.transportation_total),
        borderColor: '#10b981',
        backgroundColor: '#10b981',
        tension: 0.3,
      },
      {
        label: '光熱費',
        data: trends.map((trend) => trend.utility_total),
        borderColor: '#eab308',
        backgroundColor: '#eab308',
        tension: 0.3,
      },
      {
        label: '通信費',
        data: trends.map((trend) => trend.communication_total),
        borderColor: '#6366f1',
        backgroundColor: '#6366f1',
        tension: 0.3,
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ¥${Number(
              context.parsed.y,
            ).toLocaleString('ja-JP')}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) =>
            `¥${Number(value).toLocaleString('ja-JP')}`,
        },
      },
    },
  }

  return (
    <section className="dashboard-chart-section dashboard-six-month-line">
      <button
        type="button"
        className="dashboard-collapse-button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
      >
        <span>カテゴリ別の支出推移</span>
        <span>{isOpen ? '▲ 閉じる' : '▼ グラフを表示'}</span>
      </button>

      {isOpen && (
        <div className="dashboard-chart-container">
          {trends.length === 0 ? (
            <p className="dashboard-chart-empty">
              比較できるデータがありません。
            </p>
          ) : (
            <Line data={chartData} options={options} />
          )}
        </div>
      )}
    </section>
  )
}
