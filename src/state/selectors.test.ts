import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { buildSections, countByView, progress, sortTasks, statusOf } from './selectors'

const today = '2026-11-26'
let n = 0
const task = (over: Partial<Task> = {}): Task => ({ id: `t${++n}`, title: 'Task', due: null, done: false, createdAt: n, completedAt: null, ...over })

const list = [
  task({ title: 'Send invoice to Acme', due: '2026-11-24' }),
  task({ title: 'Review PR', due: '2026-11-26' }),
  task({ title: 'Book flights', due: '2026-11-29' }),
  task({ title: 'Read book' }),
  task({ title: 'Buy groceries', due: '2026-11-25', done: true, completedAt: 5 }),
]

describe('selectors', () => {
  it('puts each task in the right status', () => {
    expect(list.map((t) => statusOf(t, today))).toEqual(['overdue', 'today', 'upcoming', 'nodate', 'done'])
  })

  it('moves tasks between sections when the day changes', () => {
    expect(statusOf(list[2], '2026-11-29')).toBe('today')
    expect(statusOf(list[2], '2026-11-30')).toBe('overdue')
  })

  it('builds sections in order for the All view', () => {
    const sections = buildSections(list, { view: 'all', today, query: '', sort: 'due' })
    expect(sections.map((s) => s.status)).toEqual(['overdue', 'today', 'upcoming', 'nodate', 'done'])
  })

  it('filters views and search', () => {
    expect(buildSections(list, { view: 'today', today, query: '', sort: 'due' }).map((s) => s.status)).toEqual(['today'])
    const found = buildSections(list, { view: 'all', today, query: 'ACME', sort: 'due' })
    expect(found.flatMap((s) => s.tasks.map((t) => t.title))).toEqual(['Send invoice to Acme'])
  })

  it('sorts by due date, newest and A to Z', () => {
    expect(sortTasks(list, 'due').map((t) => t.title)[0]).toBe('Send invoice to Acme')
    expect(sortTasks(list, 'newest')[0].title).toBe('Buy groceries')
    expect(sortTasks(list, 'az')[0].title).toBe('Book flights')
  })

  it('counts views and progress', () => {
    expect(countByView(list, today)).toEqual({ all: 4, today: 1, upcoming: 1, overdue: 1, done: 1 })
    expect(progress(list)).toEqual({ done: 1, total: 5, percent: 20 })
  })
})
