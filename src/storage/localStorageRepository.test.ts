import { describe, expect, it } from 'vitest'
import type { Task } from '../types'
import { createLocalStorageRepository, STORAGE_KEY } from './localStorageRepository'
import { parseBackup, serializeBackup } from './backup'

const task: Task = { id: 'a', title: 'Task', due: '2026-11-26', done: false, createdAt: 1, completedAt: null }

describe('localStorageRepository', () => {
  it('saves and loads tasks', () => {
    const repo = createLocalStorageRepository(localStorage)
    expect(repo.load()).toEqual({ tasks: [], status: 'ok' })
    expect(repo.save([task])).toBe(true)
    expect(createLocalStorageRepository(localStorage).load()).toEqual({ tasks: [task], status: 'ok' })
  })

  it('keeps a backup and starts clean when saved data is damaged', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    const result = createLocalStorageRepository(localStorage).load()
    expect(result).toEqual({ tasks: [], status: 'recovered' })
    const backupKey = Object.keys(localStorage).find((k) => k.startsWith(`${STORAGE_KEY}:backup-`))
    expect(backupKey && localStorage.getItem(backupKey)).toBe('{not json')
  })

  it('rejects tasks with the wrong shape', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks: [{ id: 'x', title: '' }] }))
    expect(createLocalStorageRepository(localStorage).load().status).toBe('recovered')
  })

  it('upgrades the old bare-array format', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'x', title: 'Old', done: false }]))
    const { tasks, status } = createLocalStorageRepository(localStorage).load()
    expect(status).toBe('ok')
    expect(tasks[0]).toMatchObject({ id: 'x', title: 'Old', due: null, completedAt: null })
  })

  it('reports when the browser blocks storage', () => {
    const blocked = { setItem: () => { throw new Error('blocked') } } as unknown as Storage
    const repo = createLocalStorageRepository(blocked)
    expect(repo.load().status).toBe('unavailable')
    expect(repo.save([task])).toBe(false)
  })
})

describe('backup files', () => {
  it('round-trips tasks', () => {
    expect(parseBackup(serializeBackup([task]))).toEqual([task])
  })

  it('refuses files that are not Taskline backups', () => {
    expect(() => parseBackup('hello')).toThrow(/isn’t a Taskline backup/)
    expect(() => parseBackup(JSON.stringify({ app: 'other', tasks: [] }))).toThrow()
  })
})
