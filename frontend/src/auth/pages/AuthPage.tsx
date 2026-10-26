
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import LoginForm from '../components/LoginPage'
import RegisterForm from '../components/RegisterPage'
import '../Auth.css'

type Props = {
  login: (email: string, password: string) => Promise<void>
  register: (
    name: string,
    email: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<void>
  onAuthSuccess: () => void
}

export default function AuthPage({
  login,
  register,
  onAuthSuccess,
}: Props) {
  const location = useLocation()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'login' | 'register'>(
    location.pathname === '/register' ? 'register' : 'login',
  )

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode)
    navigate(nextMode === 'login' ? '/login' : '/register', {
      replace: true,
    })
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        {mode === 'login' ? (
          <LoginForm
            login={login}
            onRegisterClick={() => switchMode('register')}
            onLoginSuccess={onAuthSuccess}
          />
        ) : (
          <RegisterForm
            register={register}
            onLoginClick={() => switchMode('login')}
            onRegisterSuccess={onAuthSuccess}
          />
        )}
      </section>
    </main>
  )
}
