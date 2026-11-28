import type { Task } from '../types'

/**
 * Every change to the task list goes through this one pure function.
 * That keeps changes easy to test, and makes Undo simple: restore the list from before.
 */
export type TaskAction =
  | { type: 'add'; task: Task }
  | { type: 'edit'; id: string; title: string; due: string | null }
  | { type: 'toggle'; id: string; now: number }
  | { type: 'setDue'; id: string; due: string | null }
  | { type: 'remove'; id: string }
  | { type: 'clearCompleted' }
  | { type: 'removeAll' }
  | { type: 'merge'; tasks: Task[] }
  | { type: 'replace'; tasks: Task[] }

/** Trims a title and collapses inner runs of spaces. Returns "" when nothing is left. */
export function cleanTitle(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim()
}

export function tasksReducer(tasks: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case 'add': {
      const title = cleanTitle(action.task.title)
      if (!title) return tasks
      return [{ ...action.task, title }, ...tasks]
    }
    case 'edit': {
      const title = cleanTitle(action.title)
      if (!title) return tasks
      return tasks.map((t) => (t.id === action.id ? { ...t, title, due: action.due } : t))
    }
    case 'toggle':
      return tasks.map((t) =>
        t.id === action.id ? { ...t, done: !t.done, completedAt: t.done ? null : action.now } : t,
      )
    case 'setDue':
      return tasks.map((t) => (t.id === action.id ? { ...t, due: action.due } : t))
    case 'remove':
      return tasks.filter((t) => t.id !== action.id)
    case 'clearCompleted':
      return tasks.filter((t) => !t.done)
    case 'removeAll':
      return []
    case 'merge': {
      const ids = new Set(tasks.map((t) => t.id))
      const incoming = action.tasks.filter((t) => !ids.has(t.id))
      return [...incoming, ...tasks]
    }
    case 'replace':
      return action.tasks
    default:
      return tasks
  }
}
