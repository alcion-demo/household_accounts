import { useState, type SubmitEvent } from 'react'
import axios from 'axios'

type Props = {
  onLoginClick: () => void
  onRegisterSuccess: () => void
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<void>
}

export default function RegisterForm({
  onLoginClick,
  onRegisterSuccess,
  register,
}: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (password !== passwordConfirmation) {
      setError('パスワードが一致しません。')
      return
    }

    setSubmitting(true)

    try {
      await register(name, email, password, passwordConfirmation)
      onRegisterSuccess()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        const errors = err.response.data?.errors as
          | Record<string, string[]>
          | undefined
        setError(Object.values(errors ?? {}).flat()[0] ?? '入力内容を確認してください。')
      } else {
        setError('登録に失敗しました。接続設定を確認してください。')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>新規登録</h1>
      {error && <p className="auth-error" role="alert">{error}</p>}

      <label>
        名前
        <input
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={255}
          required
        />
      </label>

      <label>
        メールアドレス
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>

      <label>
        パスワード
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>

      <label>
        パスワード（確認）
        <input
          type="password"
          autoComplete="new-password"
          value={passwordConfirmation}
          onChange={(event) => setPasswordConfirmation(event.target.value)}
          required
        />
      </label>

      <button className="auth-submit" type="submit" disabled={submitting}>
        {submitting ? '登録中…' : 'アカウントを作成'}
      </button>

      <p className="auth-switch">
        すでにアカウントを持っている？
        <button className="auth-link-button" type="button" onClick={onLoginClick}>
          ログイン
        </button>
      </p>
    </form>
  )
}