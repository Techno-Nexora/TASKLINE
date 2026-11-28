import type { SortKey, Status, Task, View } from '../types'
import { daysBetween } from '../lib/dateUtils'

/** Which section a task belongs in today. */
export function statusOf(task: Task, today: string): Status {
  if (task.done) return 'done'
  if (!task.due) return 'nodate'
  const diff = daysBetween(today, task.due)
  if (diff < 0) return 'overdue'
  if (diff === 0) return 'today'
  return 'upcoming'
}

export const STATUS_LABEL: Record<Status, string> = {
  overdue: 'Overdue',
  today: 'Today',
  upcoming: 'Upcoming',
  nodate: 'No due date',
  done: 'Completed',
}

export const VIEW_LABEL: Record<View, string> = {
  all: 'All tasks',
  today: 'Today',
  upcoming: 'Upcoming',
  overdue: 'Overdue',
  done: 'Completed',
}

/** The sections each view shows, in order. */
const VIEW_SECTIONS: Record<View, Status[]> = {
  all: ['overdue', 'today', 'upcoming', 'nodate', 'done'],
  today: ['today'],
  upcoming: ['upcoming'],
  overdue: ['overdue'],
  done: ['done'],
}

export function matchesQuery(task: Task, query: string): boolean {
  const q = query.trim().toLowerCase()
  return !q || task.title.toLowerCase().includes(q)
}

export function sortTasks(tasks: Task[], sort: SortKey): Task[] {
  const copy = [...tasks]
  if (sort === 'newest') return copy.sort((a, b) => b.createdAt - a.createdAt)
  if (sort === 'az') return copy.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }))
  return copy.sort((a, b) => {
    const ad = a.due ?? '9999-12-31'
    const bd = b.due ?? '9999-12-31'
    if (ad !== bd) return ad < bd ? -1 : 1
    return b.createdAt - a.createdAt
  })
}

export interface Section {
  status: Status
  label: string
  tasks: Task[]
}

export function buildSections(tasks: Task[], opts: { view: View; today: string; query: string; sort: SortKey }): Section[] {
  const visible = tasks.filter((t) => matchesQuery(t, opts.query))
  const byStatus = new Map<Status, Task[]>()
  for (const t of visible) {
    const s = statusOf(t, opts.today)
    byStatus.set(s, [...(byStatus.get(s) ?? []), t])
  }
  return VIEW_SECTIONS[opts.view]
    .map((status) => {
      let list = sortTasks(byStatus.get(status) ?? [], opts.sort)
      // Completed tasks read best newest-finished first when sorted by date.
      if (status === 'done' && opts.sort === 'due') list = [...list].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
      return { status, label: STATUS_LABEL[status], tasks: list }
    })
    .filter((s) => s.tasks.length > 0)
}

export type Counts = Record<View, number>

/** Badge numbers for each view. "All" counts open tasks only. */
export function countByView(tasks: Task[], today: string): Counts {
  const counts: Counts = { all: 0, today: 0, upcoming: 0, overdue: 0, done: 0 }
  for (const t of tasks) {
    const s = statusOf(t, today)
    if (s === 'done') counts.done++
    else {
      counts.all++
      if (s === 'today' || s === 'upcoming' || s === 'overdue') counts[s]++
    }
  }
  return counts
}

export function progress(tasks: Task[]): { done: number; total: number; percent: number } {
  const total = tasks.length
  const done = tasks.filter((t) => t.done).length
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 }
}
