import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAuth } from './auth/hooks/useAuth'
import AuthPage from './auth/pages/AuthPage'
import CalendarPage from './pages/calendar/CalendarPage'
import DashboardPage from './pages/dashboard/DashboardPage'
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
  const location = useLocation()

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
            <header className="app-header">
              <div className="app-header-title">
                <h1>
                  {location.pathname === '/calendar'
                    ? '家計簿カレンダー'
                    : location.pathname.startsWith('/receipts')
                      ? 'レシート管理'
                      : '家計簿ダッシュボード'}
                </h1>
              </div>

              <nav className="app-navigation" aria-label="メインナビゲーション">
                <Link
                  to="/"
                  className={
                    location.pathname === '/'
                      ? 'app-nav-link active'
                      : 'app-nav-link'
                  }
                >
                  ダッシュボード
                </Link>

                <Link
                  to="/calendar"
                  className={
                    location.pathname === '/calendar'
                      ? 'app-nav-link active'
                      : 'app-nav-link'
                  }
                >
                  カレンダー
                </Link>

                <button
                  type="button"
                  className="app-nav-link logout-button"
                  onClick={() => {
                    void logout()
                  }}
                >
                  ログアウト
                </button>
              </nav>
            </header>

            <div className="page-toolbar">
              <button
                type="button"
                className="theme-toggle"
                onClick={() => setDarkMode((current) => !current)}
                aria-pressed={darkMode}
              >
                {darkMode ? '☀️ ライトモード' : '🌙 ダークモード'}
              </button>
            </div>

            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/receipts/:date" element={<ReceiptsPage />} />
              <Route
                path="/receipts/:date/new"
                element={<ReceiptCreatePage />}
              />
              <Route
                path="/receipts/:date/:id/edit"
                element={<ReceiptEditPage />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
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
                onAuthSuccess={async () => {
                  await refreshUser()
                }}
              />
            }
          />
          <Route
            path="/register"
            element={
              <AuthPage
                login={login}
                register={register}
                onAuthSuccess={async () => {
                  await refreshUser()
                }}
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