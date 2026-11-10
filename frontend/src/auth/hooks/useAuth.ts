
import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { api } from '../../lib/axios'
import type { AuthStatus, User } from '../types/auth'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  const fetchUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await api.get<User>('/api/user')
      setUser(response.data)
      setStatus('authenticated')
      return response.data
    } catch (error) {
      setUser(null)

      if (axios.isAxiosError(error) && error.response?.status === 401) {
        setStatus('unauthenticated')
        return null
      }

      setStatus('error')
      throw error
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const initializeAuth = async () => {
      const maxRetries = 5

      for (let i = 0; i < maxRetries; i++) {
        if (cancelled) return

        try {
          await fetchUser()
          return
        } catch (error) {
          const shouldRetry =
            axios.isAxiosError(error) &&
            (!error.response ||
              error.response.status >= 500 ||
              error.response.status === 429)

          if (!shouldRetry || i === maxRetries - 1) {
            return
          }

          setStatus('loading')

          await new Promise((resolve) =>
            setTimeout(resolve, 2000),
          )
        }
      }
    }

    void initializeAuth()

    return () => {
      cancelled = true
    }
  }, [fetchUser])

  const getCsrfCookie = async () => {
    await api.get('/sanctum/csrf-cookie')
  }

  const login = async (email: string, password: string) => {
    await getCsrfCookie()
    await api.post('/login', { email, password })

    const authenticatedUser = await fetchUser()

    if (!authenticatedUser) {
      throw new Error('ログイン状態を確認できませんでした。')
    }
  }

  const register = async (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => {
    await getCsrfCookie()
    await api.post('/register', {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    })

    const authenticatedUser = await fetchUser()

    if (!authenticatedUser) {
      throw new Error('登録後のログイン状態を確認できませんでした。')
    }
  }

  const logout = async () => {
    await api.post('/logout')
    setUser(null)
    setStatus('unauthenticated')
  }

  return {
    user,
    status,
    login,
    register,
    logout,
    refreshUser: fetchUser,
  }
}
