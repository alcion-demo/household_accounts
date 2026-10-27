import { useEffect, useState } from 'react'
import axios from 'axios'
import { api } from '../../../lib/axios'
import type {
  Receipt,
  ReceiptInput,
  ReceiptItemInput,
} from '../types/receipt'
import type { ReceiptItemErrors } from './useReceiptForm'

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

export function useReceiptEditForm(id: string) {
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [storeName, setStoreName] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [note, setNote] = useState('')
  const [items, setItems] = useState<ReceiptItemInput[]>([createEmptyItem()])
  const [itemErrors, setItemErrors] = useState<ReceiptItemErrors[]>([])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function fetchReceipt() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const response = await api.get<Receipt>(`/api/receipts/${id}`)
        if (cancelled) return

        const data = response.data
        setReceipt(data)
        setStoreName(data.store_name ?? '')
        setTotalAmount(
          data.total_amount === null ? '' : String(data.total_amount),
        )
        setNote(data.note ?? '')
        setItems(
          data.items.length > 0
            ? data.items.map((item) => ({
              product_name: item.product_name,
              quantity: item.quantity,
              unit_price: item.unit_price,
            }))
            : [createEmptyItem()],
        )
      } catch (error: unknown) {
        if (!cancelled) {
          setErrorMessage(
            axios.isAxiosError(error) && error.response?.status === 404
              ? 'レシートが見つかりません。'
              : 'レシートを取得できませんでした。',
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    if (id) {
      void fetchReceipt()
    } else {
      setErrorMessage('レシートIDが指定されていません。')
      setIsLoading(false)
    }

    return () => {
      cancelled = true
    }
  }, [id])

  const itemSubtotal = items.reduce(
    (sum, item) => sum + item.quantity * item.unit_price,
    0,
  )
  const parsedTotal = totalAmount.trim() === '' ? null : Number(totalAmount)
  const difference = parsedTotal === null ? null : parsedTotal - itemSubtotal

  function updateItem(index: number, changes: Partial<ReceiptItemInput>) {
    setItems((current) =>
      current.map((item, i) => (i === index ? { ...item, ...changes } : item)),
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
    setItems((current) =>
      current.length <= 1 ? current : current.filter((_, i) => i !== index),
    )
    setItemErrors((current) => current.filter((_, i) => i !== index))
    setErrorMessage('')
  }

  async function submit(): Promise<boolean> {
    if (!receipt) return false

    setErrorMessage('')
    setItemErrors([])
    setFieldErrors({})
    setIsSubmitting(true)

    const payload: ReceiptInput = {
      purchase_date: receipt.purchase_date.slice(0, 10),
      store_name: storeName.trim(),
      category: receipt.category,
      total_amount: totalAmount.trim() === '' ? null : Number(totalAmount),
      note: note.trim(),
      items,
    }

    try {
      await api.put(`/api/receipts/${id}`, payload)
      return true
    } catch (error: unknown) {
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
              if (nextItemErrors[index]) nextItemErrors[index][field] = message
            } else {
              nextFieldErrors[key] = message
            }
          }

          setItemErrors(nextItemErrors)
          setFieldErrors(nextFieldErrors)
          setErrorMessage('入力内容を確認してください。')
        } else {
          setErrorMessage(response?.data?.message ?? '変更を保存できませんでした。')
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
    receipt,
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
    isLoading,
    isSubmitting,
    errorMessage,
    submit,
  }
}