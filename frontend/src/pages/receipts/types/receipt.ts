export type ReceiptCategory = 'food' | 'daily' | 'transportation' | 'utility' | 'communication' // 修正

export type ReceiptItemInput = {
  product_name: string
  quantity: number
  unit_price: number
}

export type ReceiptInput = {
  purchase_date: string
  store_name: string
  category: ReceiptCategory
  total_amount: number | null
  note: string
  items: ReceiptItemInput[]
}

export type ReceiptItem = ReceiptItemInput & {
  id: number
}

export type Receipt = {
  id: number
  purchase_date: string
  category: ReceiptCategory
  store_name: string | null
  total_amount: number | null
  note: string | null
  items: ReceiptItem[]
}

