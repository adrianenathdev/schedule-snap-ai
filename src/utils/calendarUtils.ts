import { COURSE_COLORS, CALENDAR_START_HOUR, CALENDAR_END_HOUR, SLOT_HEIGHT_PX, SLOT_MINUTES } from '../constants'

export interface Course {
  id: string
  courseName: string
  days: string[]
  startTime: string  // "HH:MM" 24h
  endTime: string
  room: string | null
  colorIndex: number
}

/** Parse HH:MM → total minutes from midnight */
export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

/** Convert total minutes → "h:mm am/pm" */
export function minutesToDisplay(mins: number): string {
  const h = Math.floor(mins / 60)
  const m = mins % 60
  const ampm = h >= 12 ? 'pm' : 'am'
  const displayH = h > 12 ? h - 12 : h === 0 ? 12 : h
  return `${displayH}:${String(m).padStart(2, '0')}${ampm}`
}

/** Top offset in pixels for a given time */
export function timeToTopPx(time: string): number {
  const mins = timeToMinutes(time)
  const calStartMins = CALENDAR_START_HOUR * 60
  const slotsPerHour = 60 / SLOT_MINUTES
  return ((mins - calStartMins) / SLOT_MINUTES) * SLOT_HEIGHT_PX * (slotsPerHour / slotsPerHour)
}

/** Height in pixels for a time range */
export function durationToPx(start: string, end: string): number {
  const startMins = timeToMinutes(start)
  const endMins = timeToMinutes(end)
  const durationMins = Math.max(endMins - startMins, SLOT_MINUTES)
  return (durationMins / SLOT_MINUTES) * SLOT_HEIGHT_PX
}

/** Total calendar height */
export function totalCalendarHeight(): number {
  const totalSlots = ((CALENDAR_END_HOUR - CALENDAR_START_HOUR) * 60) / SLOT_MINUTES
  return totalSlots * SLOT_HEIGHT_PX
}

/** Assign stable colors based on course name hash */
export function getCourseColor(courseName: string, colorIndex: number) {
  return COURSE_COLORS[colorIndex % COURSE_COLORS.length]
}

/** Parse raw Gemini JSON response */
export function parseGeminiResponse(raw: string): Omit<Course, 'id' | 'colorIndex'>[] {
  // Strip any markdown fences
  const cleaned = raw.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
  const parsed = JSON.parse(cleaned)
  if (!Array.isArray(parsed)) throw new Error('Response is not an array')
  return parsed.map((item: Record<string, unknown>) => ({
    courseName: String(item.courseName ?? item.name ?? 'Unknown'),
    days: Array.isArray(item.days) ? item.days.map(String) : [],
    startTime: String(item.startTime ?? '09:00'),
    endTime: String(item.endTime ?? '10:00'),
    room: item.room ? String(item.room) : null,
  }))
}

/** Generate .ics calendar file content */
export function generateICS(courses: Course[]): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')

  // Map day names to BYDAY values
  const dayMap: Record<string, string> = {
    Monday: 'MO', Tuesday: 'TU', Wednesday: 'WE',
    Thursday: 'TH', Friday: 'FR', Saturday: 'SA', Sunday: 'SU',
  }

  // Find the upcoming Monday as start of week
  const monday = new Date(now)
  monday.setDate(now.getDate() - now.getDay() + 1)

  const dayOffset: Record<string, number> = {
    Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3,
    Friday: 4, Saturday: 5, Sunday: 6,
  }

  let ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//ScheduleSnap//EN\r\nCALSCALE:GREGORIAN\r\nMETHOD:PUBLISH\r\n`

  courses.forEach((course) => {
    course.days.forEach((day) => {
      const offset = dayOffset[day] ?? 0
      const eventDate = new Date(monday)
      eventDate.setDate(monday.getDate() + offset)

      const [sh, sm] = course.startTime.split(':').map(Number)
      const [eh, em] = course.endTime.split(':').map(Number)

      const dtstart = `${eventDate.getFullYear()}${pad(eventDate.getMonth() + 1)}${pad(eventDate.getDate())}T${pad(sh)}${pad(sm)}00`
      const dtend = `${eventDate.getFullYear()}${pad(eventDate.getMonth() + 1)}${pad(eventDate.getDate())}T${pad(eh)}${pad(em)}00`

      const byday = course.days.map((d) => dayMap[d]).filter(Boolean).join(',')
      const uid = `${course.id}-${day}@schedulesnap`

      ics += `BEGIN:VEVENT\r\n`
      ics += `UID:${uid}\r\n`
      ics += `DTSTART;TZID=America/New_York:${dtstart}\r\n`
      ics += `DTEND;TZID=America/New_York:${dtend}\r\n`
      ics += `RRULE:FREQ=WEEKLY;BYDAY=${byday}\r\n`
      ics += `SUMMARY:${course.courseName}\r\n`
      if (course.room) ics += `LOCATION:Room ${course.room}\r\n`
      ics += `END:VEVENT\r\n`
    })
  })

  ics += `END:VCALENDAR`
  return ics
}

/** Download a string as a file */
export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
