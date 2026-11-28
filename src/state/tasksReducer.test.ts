import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { cleanTitle, tasksReducer } from './tasksReducer'

const task = (over: Partial<Task> = {}): Task => ({ id: 'a', title: 'Task', due: null, done: false, createdAt: 1, completedAt: null, ...over })

describe('tasksReducer', () => {
  it('adds new tasks to the top with a trimmed title', () => {
    const next = tasksReducer([task({ id: 'old' })], { type: 'add', task: task({ id: 'new', title: '  Buy   milk ' }) })
    expect(next.map((t) => t.id)).toEqual(['new', 'old'])
    expect(next[0].title).toBe('Buy milk')
  })

  it('rejects empty titles when adding or editing', () => {
    const list = [task()]
    expect(tasksReducer(list, { type: 'add', task: task({ id: 'b', title: '   ' }) })).toBe(list)
    expect(tasksReducer(list, { type: 'edit', id: 'a', title: '', due: null })).toBe(list)
    expect(cleanTitle('\n\t ')).toBe('')
  })

  it('edits title and due date', () => {
    const [t] = tasksReducer([task()], { type: 'edit', id: 'a', title: 'New title', due: '2026-12-01' })
    expect(t).toMatchObject({ title: 'New title', due: '2026-12-01' })
  })

  it('toggles done and records when', () => {
    const [done] = tasksReducer([task()], { type: 'toggle', id: 'a', now: 99 })
    expect(done).toMatchObject({ done: true, completedAt: 99 })
    const [undone] = tasksReducer([done], { type: 'toggle', id: 'a', now: 100 })
    expect(undone).toMatchObject({ done: false, completedAt: null })
  })

  it('removes, clears completed and removes all', () => {
    const list = [task({ id: 'a' }), task({ id: 'b', done: true }), task({ id: 'c' })]
    expect(tasksReducer(list, { type: 'remove', id: 'b' }).map((t) => t.id)).toEqual(['a', 'c'])
    expect(tasksReducer(list, { type: 'clearCompleted' }).map((t) => t.id)).toEqual(['a', 'c'])
    expect(tasksReducer(list, { type: 'removeAll' })).toEqual([])
  })

  it('merges imported tasks without duplicating ids', () => {
    const next = tasksReducer([task({ id: 'a' })], { type: 'merge', tasks: [task({ id: 'a' }), task({ id: 'z' })] })
    expect(next.map((t) => t.id)).toEqual(['z', 'a'])
  })
})
