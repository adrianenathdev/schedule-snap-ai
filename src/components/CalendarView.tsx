import React, { useMemo, useRef } from 'react'
import { useActiveSchedule, useScheduleStore } from '../store/useScheduleStore'
import { DAYS, DAYS_SHORT, CALENDAR_START_HOUR, CALENDAR_END_HOUR, SLOT_HEIGHT_PX, SLOT_MINUTES } from '../constants'
import { timeToMinutes, minutesToDisplay, totalCalendarHeight, getCourseColor, generateICS, downloadFile } from '../utils/calendarUtils'
import type { Course } from '../utils/calendarUtils'
import { useToast } from '../hooks/useToast'
import html2canvas from 'html2canvas'

// ─── Time slot row heights ────────────────────────────────────────────────────
const TOTAL_SLOTS = ((CALENDAR_END_HOUR - CALENDAR_START_HOUR) * 60) / SLOT_MINUTES

function TimeLabels() {
  const labels: React.ReactNode[] = []
  for (let slot = 0; slot <= TOTAL_SLOTS; slot++) {
    const mins = CALENDAR_START_HOUR * 60 + slot * SLOT_MINUTES
    const isHour = mins % 60 === 0
    labels.push(
      <div
        key={slot}
        className="time-label"
        style={{
          position: 'absolute',
          top: slot * SLOT_HEIGHT_PX - 7,
          width: '100%',
          opacity: isHour ? 1 : 0,
          fontSize: '0.65rem',
        }}
      >
        {isHour ? minutesToDisplay(mins) : ''}
      </div>
    )
  }
  return <div style={{ position: 'relative', height: totalCalendarHeight() }}>{labels}</div>
}

function HourLines() {
  const lines: React.ReactNode[] = []
  for (let slot = 0; slot <= TOTAL_SLOTS; slot++) {
    const mins = CALENDAR_START_HOUR * 60 + slot * SLOT_MINUTES
    const isHour = mins % 60 === 0
    const isHalf = mins % 30 === 0 && !isHour
    lines.push(
      <div
        key={slot}
        style={{
          position: 'absolute',
          top: slot * SLOT_HEIGHT_PX,
          left: 0,
          right: 0,
          height: '1px',
          background: isHour
            ? 'var(--header-line)'
            : isHalf
              ? 'var(--header-line-half)'
              : 'var(--header-line-quarter)',
        }}
      />
    )
  }
  return <>{lines}</>
}

function CourseBlock({ course, dayIndex, onClick }: { course: Course; dayIndex: number; onClick: () => void }) {
  const color = getCourseColor(course.courseName, course.colorIndex)
  const startMins = timeToMinutes(course.startTime)
  const endMins = timeToMinutes(course.endTime)
  const calStartMins = CALENDAR_START_HOUR * 60
  const topPx = ((startMins - calStartMins) / SLOT_MINUTES) * SLOT_HEIGHT_PX
  const heightPx = Math.max(((endMins - startMins) / SLOT_MINUTES) * SLOT_HEIGHT_PX, SLOT_HEIGHT_PX)
  const isShort = heightPx < 48

  return (
    <div
      className="course-block"
      title={`${course.courseName}\n${minutesToDisplay(startMins)} – ${minutesToDisplay(endMins)}${course.room ? `\nRoom ${course.room}` : ''}\n\nClick to edit`}
      style={{
        top: topPx,
        height: heightPx,
        background: color.bg,
        borderTopColor: color.border,
        color: color.text,
      }}
      data-course-id={course.id}
      data-day={dayIndex}
      onClick={onClick}
    >
      <div className="course-block-name">{course.courseName}</div>
      {!isShort && (
        <div className="course-block-time">
          {minutesToDisplay(startMins)}–{minutesToDisplay(endMins)}
        </div>
      )}
      {!isShort && course.room && (
        <div className="course-block-room">{course.room}</div>
      )}
    </div>
  )
}

function NowLine() {
  const now = new Date()
  const currentMins = now.getHours() * 60 + now.getMinutes()
  const calStartMins = CALENDAR_START_HOUR * 60
  const calEndMins = CALENDAR_END_HOUR * 60
  if (currentMins < calStartMins || currentMins > calEndMins) return null

  const topPx = ((currentMins - calStartMins) / SLOT_MINUTES) * SLOT_HEIGHT_PX
  return (
    <div style={{
      position: 'absolute',
      top: topPx,
      left: 0,
      right: 0,
      height: '2px',
      background: 'var(--now-line)',
      zIndex: 20,
      pointerEvents: 'none',
    }}>
      <div style={{
        position: 'absolute',
        left: -4,
        top: -4,
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: 'var(--now-dot)',
        boxShadow: `0 0 8px var(--now-line)`,
      }} />
    </div>
  )
}

export default function CalendarView() {
  const activeSchedule = useActiveSchedule()
  const { viewMode, setViewMode, selectedDay, setSelectedDay, setEditingCourse, theme } = useScheduleStore()
  const calendarRef = useRef<HTMLDivElement>(null)
  const courses = activeSchedule?.courses ?? []
  const { toast } = useToast()

  const coursesByDay = useMemo(() => {
    const map = new Map<string, Course[]>()
    DAYS.forEach((d) => map.set(d, []))
    courses.forEach((c) => {
      c.days.forEach((d) => {
        const existing = map.get(d) ?? []
        map.set(d, [...existing, c])
      })
    })
    return map
  }, [courses])

  const handleExportICS = () => {
    if (!courses.length) return
    const ics = generateICS(courses)
    downloadFile(ics, 'schedule.ics', 'text/calendar')
    toast('Exported .ics file', 'success')
  }

  const handleExportImage = async () => {
    if (!calendarRef.current) return
    try {
      // Use theme-aware background color
      const bgMap: Record<string, string> = {
        aesthetic: '#0f0f1a',
        cyberpunk: '#0a0a0a',
        minimalist: '#fafafa',
      }
      const canvas = await html2canvas(calendarRef.current, {
        backgroundColor: bgMap[theme] ?? '#0f0f1a',
        scale: 2,
        logging: false,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.offsetWidth,
        windowHeight: document.documentElement.offsetHeight,
      })
      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'schedule.jpeg'
        a.click()
        URL.revokeObjectURL(url)
      }, 'image/jpeg', 0.9)
      toast('Saved as image', 'success')
    } catch {
      toast('Failed to save image', 'error')
    }
  }

  const handleCopyText = async () => {
    if (!courses.length) return
    const lines = courses.map((c) => {
      const days = c.days.map((d) => d.slice(0, 3)).join('/')
      const time = `${minutesToDisplay(timeToMinutes(c.startTime))}–${minutesToDisplay(timeToMinutes(c.endTime))}`
      return `${c.courseName} — ${days} ${time}${c.room ? `, Room ${c.room}` : ''}`
    })
    await navigator.clipboard.writeText(lines.join('\n'))
    toast('Copied to clipboard', 'success')
  }

  const handlePrint = () => {
    window.print()
  }


  const hasCourses = courses.length > 0

  const displayDays = viewMode === 'day' ? [DAYS[selectedDay]] : DAYS
  const displayDayIndices = viewMode === 'day' ? [selectedDay] : DAYS.map((_, i) => i)

  return (
    <div className="fade-in" style={{ animationDelay: '0.2s' }}>
      {/* Toolbar — only when courses exist */}
      {hasCourses && (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            Weekly View
          </span>
          <span className="chip">{courses.length} course{courses.length !== 1 ? 's' : ''}</span>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* View toggle */}
          <div className="toggle-pill">
            <button
              id="view-week-btn"
              className={`toggle-option ${viewMode === 'week' ? 'active' : ''}`}
              onClick={() => setViewMode('week')}
            >Week</button>
            <button
              id="view-day-btn"
              className={`toggle-option ${viewMode === 'day' ? 'active' : ''}`}
              onClick={() => setViewMode('day')}
            >Day</button>
          </div>

          {/* Export actions */}
          <button id="export-ics-btn" className="btn-ghost" onClick={handleExportICS} title="Ctrl+Shift+E">
            Download .ics
          </button>
          <button id="export-img-btn" className="btn-primary" style={{ padding: '0.4rem 1rem' }} onClick={handleExportImage}>
            Download Image
          </button>
          <button id="copy-text-btn" className="btn-ghost" onClick={handleCopyText}>
            Copy
          </button>
          <button id="print-btn" className="btn-ghost" onClick={handlePrint}>
            Print
          </button>
        </div>
      </div>
      )}

      {/* Day selector (day view) */}
      {viewMode === 'day' && (
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
          {DAYS.map((d, i) => (
            <button
              key={d}
              id={`day-btn-${i}`}
              className={`toggle-option ${selectedDay === i ? 'active' : ''}`}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '0.75rem',
                background: selectedDay === i ? undefined : 'var(--input-bg)',
                border: '1px solid var(--glass-border)',
              }}
              onClick={() => setSelectedDay(i)}
            >
              {DAYS_SHORT[i]}
            </button>
          ))}
        </div>
      )}

      {/* Legend */}
      {hasCourses && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        {courses.map((c) => {
          const color = getCourseColor(c.courseName, c.colorIndex)
          return (
            <div key={c.id} style={{
              display: 'flex', alignItems: 'center', gap: '0.4rem',
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              background: color.bg,
              border: `1px solid ${color.border}`,
              fontSize: '0.72rem',
              color: color.text,
              fontWeight: 500,
              cursor: 'pointer',
            }}
            onClick={() => setEditingCourse(c)}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: color.border }} />
              {c.courseName}
            </div>
          )
        })}
        </div>
      )}

      {/* Calendar */}
      <div
        ref={calendarRef}
        className="glass"
        style={{ overflowX: 'auto' }}
      >
        <div
          className="calendar-grid"
          style={{
            gridTemplateColumns: `64px repeat(${displayDays.length}, 1fr)`,
            minWidth: viewMode === 'week' ? 640 : 320,
          }}
        >
          {/* Header row */}
          <div className="calendar-header-cell" />
          {displayDays.map((d, i) => {
            const isToday = displayDayIndices[i] === (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1)
            return (
              <div
                key={d}
                className="calendar-header-cell"
                style={{
                  color: isToday ? 'var(--accent)' : undefined,
                  borderBottom: isToday ? '2px solid var(--accent)' : undefined,
                }}
              >
                {viewMode === 'week' ? DAYS_SHORT[displayDayIndices[i]] : d}
              </div>
            )
          })}

          {/* Time column + day columns */}
          <div style={{ position: 'relative', height: totalCalendarHeight() }}>
            <TimeLabels />
          </div>

          {displayDays.map((d, colIdx) => {
            const dayCourses = coursesByDay.get(d) ?? []
            const isToday = displayDayIndices[colIdx] === (new Date().getDay() === 0 ? 6 : new Date().getDay() - 1)

            return (
              <div
                key={d}
                style={{
                  position: 'relative',
                  height: totalCalendarHeight(),
                  borderLeft: '1px solid var(--border-subtle)',
                  background: isToday ? 'var(--hour-bg-today)' : undefined,
                }}
              >
                <HourLines />
                {isToday && <NowLine />}
                {dayCourses.map((c) => (
                  <CourseBlock
                    key={`${c.id}-${d}`}
                    course={c}
                    dayIndex={displayDayIndices[colIdx]}
                    onClick={() => setEditingCourse(c)}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
