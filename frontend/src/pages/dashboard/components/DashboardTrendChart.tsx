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
import type { DailyTrend } from '../types/dashboard'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
)

type DashboardTrendChartProps = {
  trends: DailyTrend[]
}

export default function DashboardTrendChart({
  trends,
}: DashboardTrendChartProps) {
  const chartData = {
    labels: trends.map((trend) => `${trend.day}日`),
    datasets: [
      {
        label: '食費',
        data: trends.map((trend) => trend.food_total),
        borderColor: '#f97316',
        backgroundColor: '#f97316',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.3,
        spanGaps: false,
      },
      {
        label: '日用品費',
        data: trends.map((trend) => trend.daily_total),
        borderColor: '#0ea5e9',
        backgroundColor: '#0ea5e9',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.3,
        spanGaps: false,
      },
      {
        label: '交通費',
        data: trends.map((trend) => trend.transportation_total),
        borderColor: '#10b981', // 例: グリーン系
        backgroundColor: '#10b981',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.3,
        spanGaps: false,
      },
      {
        label: '光熱費',
        data: trends.map((trend) => trend.utility_total),
        borderColor: '#ffffcc', // 例：黄系
        backgroundColor: '#ffffcc',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.3,
        spanGaps: false,
      },
      {
        label: '通信費',
        data: trends.map((trend) => trend.communication_total),
        borderColor: '#6366f1', // 例：インディゴ系
        backgroundColor: '#6366f1',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 6,
        tension: 0.3,
        spanGaps: false,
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
            `${context.dataset.label}: ¥${Number(context.parsed.y).toLocaleString('ja-JP')}`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          autoSkip: false,
          callback: (_value, index) => {
            const day = trends[index]?.day
            return day === 1 || day % 5 === 0 ? `${day}日` : ''
          },
          maxRotation: 0,
          minRotation: 0,
        },
      },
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
    <section className="dashboard-chart-section">
      <h2 className="dashboard-section-title">今月の日別支出推移</h2>

      <div className="dashboard-chart-container">
        {trends.length === 0 ? (
          <p className="dashboard-chart-empty">
            グラフに表示できるデータがありません。
          </p>
        ) : (
          <Line data={chartData} options={options} />
        )}
      </div>
    </section>
  )
}