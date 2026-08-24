import React from 'react'
import { useScheduleStore, useActiveSchedule } from '../store/useScheduleStore'

export default function ScheduleManager() {
  const { schedules, activeScheduleId, setActiveSchedule, removeSchedule } = useScheduleStore()

  if (!schedules.length) return null

  return (
    <div className="glass fade-in" style={{ padding: '1rem 1.25rem', animationDelay: '0.15s' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: 600, fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)' }}>
          📂 Saved Schedules
        </span>
        <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)' }}>
          {schedules.length}/10
        </span>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {schedules.map((s) => {
          const isActive = s.id === activeScheduleId
          return (
            <div
              key={s.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.3rem 0.5rem 0.3rem 0.75rem',
                borderRadius: '0.625rem',
                background: isActive
                  ? 'rgba(167,139,250,0.2)'
                  : 'rgba(255,255,255,0.04)',
                border: `1px solid ${isActive ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.07)'}`,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onClick={() => setActiveSchedule(s.id)}
            >
              <span style={{
                fontSize: '0.78rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#c4b5fd' : 'rgba(255,255,255,0.6)',
              }}>
                {s.name}
              </span>
              <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', marginLeft: '0.15rem' }}>
                ({s.courses.length})
              </span>
              <button
                id={`remove-sched-${s.id}`}
                onClick={(e) => { e.stopPropagation(); removeSchedule(s.id) }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.25)',
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  padding: '0 0.1rem',
                  lineHeight: 1,
                  transition: 'color 0.15s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#f87171')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
              >
                ✕
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
