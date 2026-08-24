// Curated Gen-Z pastel-neon palette for course blocks
export const COURSE_COLORS = [
  { bg: 'rgba(167,139,250,0.18)', border: '#a78bfa', text: '#c4b5fd', name: 'purple' },
  { bg: 'rgba(236,72,153,0.18)',  border: '#ec4899', text: '#f9a8d4', name: 'pink'   },
  { bg: 'rgba(56,189,248,0.18)',  border: '#38bdf8', text: '#7dd3fc', name: 'sky'    },
  { bg: 'rgba(52,211,153,0.18)',  border: '#34d399', text: '#6ee7b7', name: 'emerald'},
  { bg: 'rgba(251,191,36,0.18)',  border: '#fbbf24', text: '#fcd34d', name: 'amber'  },
  { bg: 'rgba(248,113,113,0.18)', border: '#f87171', text: '#fca5a5', name: 'red'    },
  { bg: 'rgba(129,140,248,0.18)', border: '#818cf8', text: '#a5b4fc', name: 'indigo' },
  { bg: 'rgba(45,212,191,0.18)',  border: '#2dd4bf', text: '#5eead4', name: 'teal'   },
  { bg: 'rgba(249,115,22,0.18)',  border: '#f97316', text: '#fdba74', name: 'orange' },
  { bg: 'rgba(192,132,252,0.18)', border: '#c084fc', text: '#d8b4fe', name: 'violet' },
]

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
export const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Calendar display: 7am–10pm in 30-min slots
export const CALENDAR_START_HOUR = 7
export const CALENDAR_END_HOUR   = 22
export const SLOT_MINUTES        = 15
export const SLOT_HEIGHT_PX      = 16

export const EXAMPLE_SCHEDULE = `CS101 - Mon/Wed 9:00am-10:15am, Room 305
PSY202 - Tue/Thu 1:00pm-2:30pm, Room 102
MATH301 - Mon/Wed/Fri 11:00am-11:50am, Room 214
ENG150 - Tuesday 3:30pm-6:00pm, Room 118
PHYS201 - Mon/Wed 2:00pm-3:15pm, Lab 007
ART110 - Friday 9:00am-12:00pm, Studio 3`

export const GEMINI_PROMPT = `You are a university schedule parser. Extract ALL courses from the following schedule text.

Return ONLY a valid JSON array. No markdown, no explanation, just raw JSON.

Each object must have:
- "courseName": string (e.g. "CS101" or "Introduction to Psychology")
- "days": array of full day names from ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
- "startTime": 24h string "HH:MM" (e.g. "09:00", "13:30")
- "endTime": 24h string "HH:MM"
- "room": string or null

Schedule text:
`

export const GEMINI_VISION_PROMPT = `You are a university schedule parser. Look at this image of a university schedule and extract ALL courses you can identify.

Return ONLY a valid JSON array. No markdown, no explanation, just raw JSON.

Each object must have:
- "courseName": string (e.g. "CS101" or "Introduction to Psychology")
- "days": array of full day names from ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]
- "startTime": 24h string "HH:MM" (e.g. "09:00", "13:30")
- "endTime": 24h string "HH:MM"
- "room": string or null

If any additional text context is provided below, use it to help parse the schedule:
`

