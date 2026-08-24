import React from 'react'
import { useScheduleStore, useActiveSchedule } from '../store/useScheduleStore'
import { useNextClass, formatCountdown } from '../hooks/useNextClass'
import { getCourseColor } from '../utils/calendarUtils'
import ThemeSwitcher from './ThemeSwitcher'

export default function Header() {
  const { apiKey, setApiKey, tokenUsage } = useScheduleStore()
  const [showApiInput, setShowApiInput] = React.useState(false)
  const [apiDraft, setApiDraft] = React.useState('')
  const activeSchedule = useActiveSchedule()
  const courses = activeSchedule?.courses ?? []
  const { course: nextCourse, minutesUntil, label } = useNextClass(courses)

  const saveKey = () => {
    if (apiDraft.trim()) {
      setApiKey(apiDraft.trim())
      setShowApiInput(false)
      setApiDraft('')
    }
  }

  const color = nextCourse ? getCourseColor(nextCourse.courseName, nextCourse.colorIndex) : null

  return (
    <header style={{ marginBottom: '2rem' }}>
      {/* Main title row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem' }}>
            <h1
              className="gradient-text text-glow"
              style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', lineHeight: 1 }}
            >
              ScheduleSnap
            </h1>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            AI-powered schedule → calendar converter
          </p>
        </div>

        {/* Right side controls */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.6rem' }}>
          {/* Theme switcher */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <ThemeSwitcher />
          </div>

          {/* Token usage chips */}
          {tokenUsage && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className="chip">⚡ {tokenUsage.prompt + tokenUsage.response} tokens</span>
              <span className="chip" style={{ background: 'var(--toast-success-bg)', borderColor: 'var(--toast-success-border)', color: 'var(--toast-success-text)' }}>
                ~${(((tokenUsage.prompt + tokenUsage.response) / 1_000_000) * 0.10).toFixed(5)} est.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Countdown banner */}
      {nextCourse && (
        <div
          className="fade-in"
          style={{
            marginTop: '1.25rem',
            padding: '0.75rem 1.25rem',
            background: color ? `${color.bg}` : 'var(--glass-bg)',
            border: `1px solid ${color?.border ?? 'var(--glass-border)'}`,
            borderRadius: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1 }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
                Next class · {label}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.92rem', color: color?.text ?? 'var(--text-primary)' }}>
                {nextCourse.courseName}
                {nextCourse.room && <span style={{ opacity: 0.6, fontWeight: 400 }}> · Room {nextCourse.room}</span>}
              </div>
            </div>
          </div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '1.5rem',
            color: color?.text ?? 'var(--text-primary)',
          }}>
            {formatCountdown(minutesUntil)}
          </div>
        </div>
      )}
    </header>
  )
}
