import { useState, type SubmitEvent } from 'react'
import axios from 'axios'

type Props = {
  onRegisterClick: () => void
  onLoginSuccess: () => void
  login: (email: string, password: string) => Promise<void>
}

export default function LoginForm({
  onRegisterClick,
  onLoginSuccess,
  login,
}: Props) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await login(email, password)
      onLoginSuccess()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        setError('メールアドレスまたはパスワードを確認してください。')
      } else {
        setError('ログインに失敗しました。接続設定を確認してください。')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <h1>ログイン</h1>
      {error && <p className="auth-error" role="alert">{error}</p>}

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
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </label>

      <button className="auth-submit" type="submit" disabled={submitting}>
        {submitting ? 'ログイン中…' : 'ログイン'}
      </button>

      <p className="auth-switch">
        アカウントを持っていない？
        <button className="auth-link-button" type="button" onClick={onRegisterClick}>
          新規登録
        </button>
      </p>
    </form>
  )
}