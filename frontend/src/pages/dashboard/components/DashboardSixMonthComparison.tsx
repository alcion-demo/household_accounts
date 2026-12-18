import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'
import type { ChartOptions } from 'chart.js'
import type { MonthlyTrend } from '../types/dashboard'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
)

type DashboardSixMonthComparisonProps = {
  trends: MonthlyTrend[]
}

export default function DashboardSixMonthComparison({
  trends,
}: DashboardSixMonthComparisonProps) {
  const chartData = {
    labels: trends.map((trend) => {
      const [, month] = trend.month.split('-')
      return `${Number(month)}月`
    }),
    datasets: [
      {
        label: '食費',
        data: trends.map((trend) => trend.food_total),
        backgroundColor: '#f97316',
        stack: 'expenses',
      },
      {
        label: '日用品費',
        data: trends.map((trend) => trend.daily_total),
        backgroundColor: '#0ea5e9',
        stack: 'expenses',
      },
      {
        label: '交通費',
        data: trends.map((trend) => trend.transportation_total),
        backgroundColor: '#10b981',
        stack: 'expenses',
      },
      {
        label: '光熱費',
        data: trends.map((trend) => trend.utility_total),
        backgroundColor: '#eab308',
        stack: 'expenses',
      },
      {
        label: '通信費',
        data: trends.map((trend) => trend.communication_total),
        backgroundColor: '#6366f1',
        stack: 'expenses',
      },
    ],
  }

  const options: ChartOptions<'bar'> = {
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
          footer: (items) => {
            const total = items.reduce(
              (sum, item) => sum + Number(item.parsed.y),
              0,
            )

            return `合計: ¥${total.toLocaleString('ja-JP')}`
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        grid: {
          display: false,
        },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: {
          callback: (value) =>
            `¥${Number(value).toLocaleString('ja-JP')}`,
        },
      },
    },
  }

  return (
    <section className="dashboard-chart-section">
      <h2 className="dashboard-section-title">
        過去6か月の支出比較
      </h2>

      <div className="dashboard-chart-container">
        {trends.length === 0 ? (
          <p className="dashboard-chart-empty">
            比較できるデータがありません。
          </p>
        ) : (
          <Bar data={chartData} options={options} />
        )}
      </div>
    </section>
  )
}
