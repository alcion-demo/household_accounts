import { useState } from 'react'
import axios from 'axios'
import { api } from '../../../lib/axios'
import type { ReceiptCategory, ReceiptInput, ReceiptItemInput } from '../types/receipt'

export type ReceiptItemErrors = {
  product_name?: string
  quantity?: string
  unit_price?: string
}

type LaravelValidationError = {
  message?: string
  errors?: Record<string, string[]>
}

function createEmptyItem(): ReceiptItemInput {
  return {
    product_name: '',
    quantity: 1,
    unit_price: 0,
  }
}

export function useReceiptForm(purchaseDate: string, category: ReceiptCategory,) {
  const [storeName, setStoreName] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [note, setNote] = useState('')
  const [items, setItems] = useState<ReceiptItemInput[]>([
    createEmptyItem(),
  ])
  const [itemErrors, setItemErrors] = useState<ReceiptItemErrors[]>([])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const itemSubtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0,
  )

  const parsedTotal = totalAmount === '' ? null : Number(totalAmount)
  const difference =
    parsedTotal === null ? null : parsedTotal - itemSubtotal

  function updateItem(
    index: number,
    changes: Partial<ReceiptItemInput>,
  ) {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, ...changes } : item,
      ),
    )

    setItemErrors((current) =>
      current.map((errors, i) => {
        if (i !== index) return errors

        const next = { ...errors }
        Object.keys(changes).forEach((key) => {
          delete next[key as keyof ReceiptItemErrors]
        })
        return next
      }),
    )

    setErrorMessage('')
  }

  function addItem() {
    setItems((current) => [...current, createEmptyItem()])
    setItemErrors((current) => [...current, {}])
  }

  function removeItem(index: number) {
    setItems((current) => {
      if (current.length <= 1) return current
      return current.filter((_, i) => i !== index)
    })
    setItemErrors((current) => current.filter((_, i) => i !== index))
    setErrorMessage('')
  }

  async function submit(): Promise<boolean> {
    setErrorMessage('')
    setItemErrors([])
    setFieldErrors({})

    const payload: ReceiptInput = {
      purchase_date: purchaseDate,
      category,
      store_name: storeName.trim(),
      total_amount: totalAmount.trim() === ''
        ? null
        : Number(totalAmount),
      note: note.trim(),
      items,
    }

    setIsSubmitting(true)

    try {
      await api.post('/api/receipts', payload)
      return true
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.log('ステータス:', error.response?.status)
        console.log('Laravelのレスポンス:', error.response?.data)
      }

      if (axios.isAxiosError<LaravelValidationError>(error)) {
        const response = error.response
        const serverErrors = response?.data?.errors

        if (response?.status === 422 && serverErrors) {
          const nextItemErrors: ReceiptItemErrors[] = items.map(() => ({}))
          const nextFieldErrors: Record<string, string> = {}

          for (const [key, messages] of Object.entries(serverErrors)) {
            const message = messages[0]
            if (!message) continue

            const match = key.match(
              /^items\.(\d+)\.(product_name|quantity|unit_price)$/,
            )

            if (match) {
              const index = Number(match[1])
              const field = match[2] as keyof ReceiptItemErrors

              if (nextItemErrors[index]) {
                nextItemErrors[index][field] = message
              }
            } else {
              nextFieldErrors[key] = message
            }
          }

          setItemErrors(nextItemErrors)
          setFieldErrors(nextFieldErrors)
          setErrorMessage('入力内容を確認してください。')
        } else {
          setErrorMessage(
            response?.data?.message ?? 'レシートを登録できませんでした。',
          )
        }
      } else {
        setErrorMessage('通信に失敗しました。API 接続を確認してください。')
      }

      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    storeName,
    setStoreName,
    totalAmount,
    setTotalAmount,
    note,
    setNote,
    items,
    itemErrors,
    fieldErrors,
    updateItem,
    addItem,
    removeItem,
    itemSubtotal,
    difference,
    isSubmitting,
    errorMessage,
    submit,
  }
}