// 金額を日本円表示にする
export function formatYen(amount: number): string {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    maximumFractionDigits: 0,
  }).format(amount)
}

// YYYY-MM形式から表示用の年月を作る
export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)

  return `${year}年${monthNumber}月`
}

// 前月を取得する
export function getPreviousMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 2, 1)

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// 次月を取得する
export function getNextMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber, 1)

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// 現在の年月をYYYY-MM形式で取得する
export function getCurrentMonth(): string {
  const now = new Date()

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}