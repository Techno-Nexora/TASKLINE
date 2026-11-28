import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { Task } from '../types'
import type { LoadStatus, TaskRepository } from '../storage/TaskRepository'
import { cleanTitle, tasksReducer } from './tasksReducer'
import { newId } from '../lib/id'

export const UNDO_MS = 6000
const SAVE_DELAY_MS = 300

export interface UndoInfo {
  /** Changes every time, so the toast restarts its countdown. */
  key: number
  message: string
  snapshot: Task[]
}

/**
 * The app's single source of truth for tasks.
 * Loads once, saves shortly after each change (and right away when the page is hidden),
 * and keeps one step of Undo for anything destructive.
 */
export function useTasks(repo: TaskRepository) {
  const [initial] = useState(() => repo.load())
  const [tasks, dispatch] = useReducer(tasksReducer, initial.tasks)
  const [loadStatus] = useState<LoadStatus>(initial.status)
  const [saved, setSaved] = useState(initial.status !== 'unavailable')
  const [undo, setUndo] = useState<UndoInfo | null>(null)

  // Latest values for event handlers, kept in sync after each render.
  const latest = useRef(tasks)
  useLayoutEffect(() => {
    latest.current = tasks
  }, [tasks])

  // Save a moment after changes settle.
  useEffect(() => {
    const timer = setTimeout(() => setSaved(repo.save(tasks)), SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [tasks, repo])

  // Never lose the last change when the tab closes or the phone switches apps.
  useEffect(() => {
    const flush = () => repo.save(latest.current)
    const onVisibility = () => document.visibilityState === 'hidden' && flush()
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [repo])

  // Undo offers expire after a few seconds.
  useEffect(() => {
    if (!undo) return
    const timer = setTimeout(() => setUndo(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [undo])

  const offerUndo = useCallback((message: string, snapshot: Task[]) => {
    setUndo({ key: Date.now() + Math.random(), message, snapshot })
  }, [])

  const add = useCallback((title: string, due: string | null): boolean => {
    if (!cleanTitle(title)) return false
    dispatch({ type: 'add', task: { id: newId(), title, due, done: false, createdAt: Date.now(), completedAt: null } })
    return true
  }, [])

  const edit = useCallback((id: string, title: string, due: string | null): boolean => {
    if (!cleanTitle(title)) return false
    dispatch({ type: 'edit', id, title, due })
    return true
  }, [])

  const toggle = useCallback((id: string) => dispatch({ type: 'toggle', id, now: Date.now() }), [])

  const setDue = useCallback((id: string, due: string | null) => dispatch({ type: 'setDue', id, due }), [])

  const remove = useCallback(
    (id: string) => {
      const before = latest.current
      const task = before.find((t) => t.id === id)
      if (!task) return
      dispatch({ type: 'remove', id })
      offerUndo(`Deleted “${task.title}”`, before)
    },
    [offerUndo],
  )

  const clearCompleted = useCallback(() => {
    const before = latest.current
    const n = before.filter((t) => t.done).length
    if (!n) return
    dispatch({ type: 'clearCompleted' })
    offerUndo(`Cleared ${n} completed ${n === 1 ? 'task' : 'tasks'}`, before)
  }, [offerUndo])

  const removeAll = useCallback(() => {
    const before = latest.current
    if (!before.length) return
    dispatch({ type: 'removeAll' })
    offerUndo(`Deleted all ${before.length} ${before.length === 1 ? 'task' : 'tasks'}`, before)
  }, [offerUndo])

  const importTasks = useCallback(
    (incoming: Task[]): number => {
      const before = latest.current
      const ids = new Set(before.map((t) => t.id))
      const fresh = incoming.filter((t) => !ids.has(t.id))
      if (!fresh.length) return 0
      dispatch({ type: 'merge', tasks: fresh })
      offerUndo(`Imported ${fresh.length} ${fresh.length === 1 ? 'task' : 'tasks'}`, before)
      return fresh.length
    },
    [offerUndo],
  )

  const undoRef = useRef(undo)
  useLayoutEffect(() => {
    undoRef.current = undo
  }, [undo])
  const undoLast = useCallback(() => {
    const current = undoRef.current
    if (!current) return
    dispatch({ type: 'replace', tasks: current.snapshot })
    setUndo(null)
  }, [])

  const dismissUndo = useCallback(() => setUndo(null), [])

  return { tasks, loadStatus, saved, undo, add, edit, toggle, setDue, remove, clearCompleted, removeAll, importTasks, undoLast, dismissUndo }
}

export type TasksApi = ReturnType<typeof useTasks>
