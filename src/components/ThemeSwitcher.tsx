import React from 'react'
import { useScheduleStore } from '../store/useScheduleStore'
import { THEMES, THEME_ORDER, nextTheme } from '../themes'
import type { ThemeId } from '../themes'

export default function ThemeSwitcher() {
  const { theme, setTheme } = useScheduleStore()

  return (
    <div className="toggle-pill" style={{ gap: '0.15rem' }}>
      {THEME_ORDER.map((tid) => {
        const t = THEMES[tid]
        const isActive = theme === tid
        return (
          <button
            key={tid}
            id={`theme-btn-${tid}`}
            className={`toggle-option ${isActive ? 'active' : ''}`}
            onClick={() => setTheme(tid)}
            title={`${t.label} theme (Ctrl+Shift+C to cycle)`}
            style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }}
          >
            <span style={{ marginRight: '0.2rem' }} /> {t.label}
          </button>
        )
      })}
    </div>
  )
}
