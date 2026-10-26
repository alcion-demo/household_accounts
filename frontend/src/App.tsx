import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/hooks/useAuth'
import AuthPage from './auth/pages/AuthPage'
import CalendarPage from './pages/calendar/CalendarPage'
import ReceiptsPage from './pages/receipts/ReceiptsPage'
import ReceiptCreatePage from './pages/receipts/ReceiptCreatePage'
import ReceiptEditPage from './pages/receipts/ReceiptEditPage'
import './App.css'

const DARK_MODE_KEY = 'household-dark-mode'

function App() {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem(DARK_MODE_KEY) === 'true',
  )

  const { user, status, login, register, refreshUser, logout } = useAuth()

  useEffect(() => {
    localStorage.setItem(DARK_MODE_KEY, String(darkMode))
  }, [darkMode])

  if (status === 'loading') {
    return <p>認証状態を確認中…</p>
  }

  if (status === 'error') {
    return <p>認証状態を取得できませんでした。API 接続を確認してください。</p>
  }

  return (
    <div className={darkMode ? 'app-shell dark' : 'app-shell'}>
      {status === 'authenticated' ? (
        user ? (
          <>
            <div className="page-toolbar">
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setDarkMode((current) => !current)}
                aria-pressed={darkMode}
              >
                {darkMode ? '☀️ ライトモード' : '🌙 ダークモード'}
              </button>

              <button
                type="button"
                className="logout-button"
                onClick={() => {
                  void logout()
                }}
              >
                ログアウト
              </button>
            </div>

            <Routes>
              <Route path="/" element={<CalendarPage />} />
              <Route path="/receipts/:date" element={<ReceiptsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
              <Route
                path="/receipts/:date/new"
                element={<ReceiptCreatePage />}
              />
              <Route
                path="/receipts/:date/:id/edit"
                element={<ReceiptEditPage />}
              />
              <Route path="/receipts/:date" element={<ReceiptsPage />} />
            </Routes>
          </>
        ) : (
          <Navigate to="/login" replace />
        )
      ) : (
        <Routes>
          <Route
            path="/login"
            element={
              <AuthPage
                login={login}
                register={register}
                onAuthSuccess={() => void refreshUser()}
              />
            }
          />
          <Route
            path="/register"
            element={
              <AuthPage
                login={login}
                register={register}
                onAuthSuccess={() => void refreshUser()}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </div>
  )
}

export default App