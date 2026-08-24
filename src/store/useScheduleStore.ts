import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Course } from '../utils/calendarUtils'
import type { ThemeId } from '../themes'

export interface Schedule {
  id: string
  name: string
  rawText: string
  courses: Course[]
  createdAt: number
}

type PersistedState = Pick<ScheduleStore, 'schedules' | 'activeScheduleId' | 'viewMode' | 'theme'>

interface ScheduleStore {
  // API Key
  apiKey: string
  setApiKey: (key: string) => void

  // Theme
  theme: ThemeId
  setTheme: (t: ThemeId) => void

  // Schedules
  schedules: Schedule[]
  activeScheduleId: string | null
  addSchedule: (s: Schedule) => void
  removeSchedule: (id: string) => void
  setActiveSchedule: (id: string) => void
  updateScheduleCourses: (scheduleId: string, courses: Course[]) => void

  // UI state
  isLoading: boolean
  setIsLoading: (v: boolean) => void
  error: string | null
  setError: (e: string | null) => void
  tokenUsage: { prompt: number; response: number } | null
  setTokenUsage: (u: { prompt: number; response: number } | null) => void

  // Modal state
  editingCourse: Course | null
  setEditingCourse: (c: Course | null) => void

  // View
  viewMode: 'week' | 'day'
  setViewMode: (m: 'week' | 'day') => void
  selectedDay: number
  setSelectedDay: (d: number) => void
}

export const useScheduleStore = create<ScheduleStore>()(
  persist(
    (set) => ({
      apiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
      setApiKey: (key) => set({ apiKey: key }),

      theme: 'aesthetic' as ThemeId,
      setTheme: (t) => set({ theme: t }),

      schedules: [],
      activeScheduleId: null,

      addSchedule: (s) =>
        set((state) => ({
          schedules: [s, ...state.schedules].slice(0, 10),
          activeScheduleId: s.id,
        })),

      removeSchedule: (id) =>
        set((state) => {
          const filtered = state.schedules.filter((s) => s.id !== id)
          return {
            schedules: filtered,
            activeScheduleId:
              state.activeScheduleId === id
                ? filtered[0]?.id ?? null
                : state.activeScheduleId,
          }
        }),

      setActiveSchedule: (id) => set({ activeScheduleId: id }),

      updateScheduleCourses: (scheduleId, courses) =>
        set((state) => ({
          schedules: state.schedules.map((s) =>
            s.id === scheduleId ? { ...s, courses } : s
          ),
        })),

      isLoading: false,
      setIsLoading: (v) => set({ isLoading: v }),
      error: null,
      setError: (e) => set({ error: e }),
      tokenUsage: null,
      setTokenUsage: (u) => set({ tokenUsage: u }),

      editingCourse: null,
      setEditingCourse: (c) => set({ editingCourse: c }),

      viewMode: 'week',
      setViewMode: (m) => set({ viewMode: m }),
      selectedDay: new Date().getDay() === 0 ? 6 : new Date().getDay() - 1,
      setSelectedDay: (d) => set({ selectedDay: d }),
    }),
    {
      name: 'schedulesnap-store',
      partialize: (state: ScheduleStore): PersistedState => ({
        schedules: state.schedules,
        activeScheduleId: state.activeScheduleId,
        viewMode: state.viewMode,
        theme: state.theme,
      }),
      // Always re-read apiKey from env on rehydration so .env.local is the source of truth
      merge: (persisted, current) => ({
        ...current,
        ...(persisted as Partial<ScheduleStore>),
        apiKey: import.meta.env.VITE_GEMINI_API_KEY || (persisted as Partial<ScheduleStore>).apiKey || '',
      }),
    }
  )
)

// Selectors
export const useActiveSchedule = () => {
  const { schedules, activeScheduleId } = useScheduleStore()
  return schedules.find((s) => s.id === activeScheduleId) ?? null
}
