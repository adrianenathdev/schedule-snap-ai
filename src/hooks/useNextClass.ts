import { useState, useEffect } from 'react'
import dayjs from 'dayjs'
import { DAYS } from '../constants'
import { timeToMinutes } from '../utils/calendarUtils'
import type { Course } from '../utils/calendarUtils'

/** Returns { day (0-6), minutesUntil, course } for the next upcoming class */
export function useNextClass(courses: Course[]) {
  const [nextInfo, setNextInfo] = useState<{
    course: Course | null
    minutesUntil: number
    label: string
  }>({ course: null, minutesUntil: 0, label: '' })

  useEffect(() => {
    const compute = () => {
      const now = dayjs()
      const currentDay = now.day() // 0=Sun
      const currentMins = now.hour() * 60 + now.minute()

      // Map JS day (0=Sun) → DAYS index (0=Mon)
      const todayIdx = currentDay === 0 ? 6 : currentDay - 1

      let best: { course: Course; minutesUntil: number; label: string } | null = null

      for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
        const checkDayIdx = (todayIdx + dayOffset) % 7
        const dayName = DAYS[checkDayIdx]

        const dayCourses = courses.filter((c) => c.days.includes(dayName))
        for (const c of dayCourses) {
          const startMins = timeToMinutes(c.startTime)
          const totalMinsUntil = dayOffset * 1440 + startMins - currentMins
          if (totalMinsUntil > 0) {
            if (!best || totalMinsUntil < best.minutesUntil) {
              const label =
                dayOffset === 0
                  ? 'Today'
                  : dayOffset === 1
                  ? 'Tomorrow'
                  : dayName
              best = { course: c, minutesUntil: totalMinsUntil, label }
            }
          }
        }
      }

      setNextInfo(
        best ?? { course: null, minutesUntil: 0, label: 'No upcoming classes' }
      )
    }

    compute()
    const interval = setInterval(compute, 30_000)
    return () => clearInterval(interval)
  }, [courses])

  return nextInfo
}

/** Format minutes into a human-readable countdown */
export function formatCountdown(mins: number): string {
  if (mins < 1) return 'Starting now!'
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}
