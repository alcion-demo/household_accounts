import { useState } from 'react'
import CalendarPage from './pages/CalendarPage'
import './App.css'

function App() {
  const [darkMode, setDarkMode] = useState(false)

  return (
    <div className={darkMode ? 'app-shell dark' : 'app-shell'}>
      <button
        type="button"
        className="theme-toggle"
        onClick={() => setDarkMode((current) => !current)}
        aria-pressed={darkMode}
      >
        {darkMode ? '☀️ ライトモード' : '🌙 ダークモード'}
      </button>

      <CalendarPage />
    </div>
  )
}

export default App