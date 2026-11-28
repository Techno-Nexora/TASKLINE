/** One task. Dates are stored as local calendar days ("YYYY-MM-DD") so they never shift with time zones. */
export interface Task {
  id: string
  title: string
  /** Optional due day, "YYYY-MM-DD". */
  due: string | null
  done: boolean
  createdAt: number
  completedAt: number | null
}

/** Where a task sits on the list. Each status keeps one colour across the whole app. */
export type Status = 'overdue' | 'today' | 'upcoming' | 'nodate' | 'done'

/** The five views in the sidebar (desktop) and filter chips (phone). */
export type View = 'all' | 'today' | 'upcoming' | 'overdue' | 'done'

export type SortKey = 'due' | 'newest' | 'az'

export type ThemePref = 'light' | 'dark' | 'system'
