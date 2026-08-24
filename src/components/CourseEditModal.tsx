import React, { useState, useEffect } from 'react'
import { useScheduleStore, useActiveSchedule } from '../store/useScheduleStore'
import { DAYS, DAYS_SHORT, COURSE_COLORS } from '../constants'
import { minutesToDisplay, timeToMinutes, getCourseColor } from '../utils/calendarUtils'
import type { Course } from '../utils/calendarUtils'

export default function CourseEditModal() {
  const { editingCourse, setEditingCourse, updateScheduleCourses } = useScheduleStore()
  const activeSchedule = useActiveSchedule()

  const [name, setName] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [room, setRoom] = useState('')
  const [days, setDays] = useState<string[]>([])
  const [colorIndex, setColorIndex] = useState(0)

  useEffect(() => {
    if (editingCourse) {
      setName(editingCourse.courseName)
      setStartTime(editingCourse.startTime)
      setEndTime(editingCourse.endTime)
      setRoom(editingCourse.room ?? '')
      setDays(editingCourse.days)
      setColorIndex(editingCourse.colorIndex)
    }
  }, [editingCourse])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingCourse(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setEditingCourse])

  if (!editingCourse || !activeSchedule) return null

  const handleSave = () => {
    const updatedCourses = activeSchedule.courses.map((c) =>
      c.id === editingCourse.id
        ? { ...c, courseName: name, startTime, endTime, room: room || null, days, colorIndex }
        : c
    )
    updateScheduleCourses(activeSchedule.id, updatedCourses)
    setEditingCourse(null)
  }

  const handleDelete = () => {
    const filtered = activeSchedule.courses.filter((c) => c.id !== editingCourse.id)
    updateScheduleCourses(activeSchedule.id, filtered)
    setEditingCourse(null)
  }

  const toggleDay = (day: string) => {
    setDays((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day])
  }

  return (
    <div className="modal-overlay" onClick={() => setEditingCourse(null)}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)' }}>
            Edit Course
          </h3>
          <button
            className="btn-ghost"
            onClick={() => setEditingCourse(null)}
            style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
          >
            ✕
          </button>
        </div>

        {/* Course Name */}
        <div style={{ marginBottom: '0.85rem' }}>
          <label className="form-label">Course Name</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            id="edit-course-name"
          />
        </div>

        {/* Days */}
        <div style={{ marginBottom: '0.85rem' }}>
          <label className="form-label">Days</label>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {DAYS.map((d, i) => (
              <button
                key={d}
                className={`toggle-option ${days.includes(d) ? 'active' : ''}`}
                onClick={() => toggleDay(d)}
                style={{
                  padding: '0.3rem 0.6rem',
                  borderRadius: '0.5rem',
                  fontSize: '0.75rem',
                  background: days.includes(d) ? undefined : 'var(--input-bg)',
                  border: '1px solid var(--glass-border)',
                }}
              >
                {DAYS_SHORT[i]}
              </button>
            ))}
          </div>
        </div>

        {/* Times */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div>
            <label className="form-label">Start Time</label>
            <input
              className="form-input"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              id="edit-start-time"
            />
          </div>
          <div>
            <label className="form-label">End Time</label>
            <input
              className="form-input"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              id="edit-end-time"
            />
          </div>
        </div>

        {/* Room */}
        <div style={{ marginBottom: '0.85rem' }}>
          <label className="form-label">Room</label>
          <input
            className="form-input"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="e.g. Room 305"
            id="edit-room"
          />
        </div>

        {/* Color Picker */}
        <div style={{ marginBottom: '1.25rem' }}>
          <label className="form-label">Color</label>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {COURSE_COLORS.map((c, i) => (
              <button
                key={i}
                onClick={() => setColorIndex(i)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: c.border,
                  border: colorIndex === i ? '3px solid var(--text-primary)' : '2px solid transparent',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  transform: colorIndex === i ? 'scale(1.15)' : 'scale(1)',
                }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between' }}>
          <button
            className="btn-ghost"
            onClick={handleDelete}
            style={{ color: 'var(--toast-error-text)', borderColor: 'var(--toast-error-border)' }}
            id="delete-course-btn"
          >
            🗑 Delete
          </button>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn-ghost" onClick={() => setEditingCourse(null)}>Cancel</button>
            <button className="btn-primary" onClick={handleSave} style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }} id="save-course-btn">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
