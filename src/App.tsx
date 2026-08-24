import React, { useEffect } from 'react'
import Header from './components/Header'
import InputSection from './components/InputSection'
import CalendarView from './components/CalendarView'
import ScheduleManager from './components/ScheduleManager'
import LoadingSkeleton from './components/LoadingSkeleton'
import Particles from './components/Particles'
import ToastContainer from './components/Toast'
import CourseEditModal from './components/CourseEditModal'
import { useScheduleStore, useActiveSchedule } from './store/useScheduleStore'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { nextTheme } from './themes'

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '3rem 1rem',
        color: 'var(--text-faint)',
      }}
      className="fade-in"
    >
      <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🗓️</div>
      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '1rem', marginBottom: '0.4rem', color: 'var(--text-muted)' }}>
        Your calendar will appear here
      </p>
      <p style={{ fontSize: '0.8rem' }}>
        Paste your schedule above and hit Generate ✨
      </p>
    </div>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const isLoading = useScheduleStore((s) => s.isLoading)
  const theme = useScheduleStore((s) => s.theme)
  const setTheme = useScheduleStore((s) => s.setTheme)
  const setEditingCourse = useScheduleStore((s) => s.setEditingCourse)
  const editingCourse = useScheduleStore((s) => s.editingCourse)
  const activeSchedule = useActiveSchedule()

  // Apply theme attribute to body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
  }, [theme])

  // Global keyboard shortcuts
  useKeyboardShortcuts({
    'cmd+shift+c': () => setTheme(nextTheme(theme)),
    'escape': () => { if (editingCourse) setEditingCourse(null) },
  })

  return (
    <div className="bg-animated" style={{ minHeight: '100dvh', position: 'relative' }}>
      <Particles />

      {/* Content wrapper */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1200px',
          margin: '0 auto',
          padding: 'clamp(1rem, 4vw, 2rem)',
        }}
      >
        <Header />

        <div className="layout-landscape">
          {/* Input panel */}
          <div className="input-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <InputSection />
            <ScheduleManager />
          </div>

          {/* Calendar panel */}
          <div className="calendar-panel">
            {isLoading && <LoadingSkeleton />}
            <CalendarView />
          </div>
        </div>

        {/* Footer */}
        <footer style={{
          marginTop: '3rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-subtle)',
          textAlign: 'center',
          fontSize: '0.75rem',
          color: 'var(--text-faint)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
        }}>
          <span>ScheduleSnap</span>
          <span>·</span>
          <span>Powered by Gemini 3.6 Flash</span>
          <span>·</span>
          <span>Data stored locally only</span>
        </footer>
      </div>

      {/* Modals & overlays */}
      <CourseEditModal />
      <ToastContainer />
    </div>
  )
}
