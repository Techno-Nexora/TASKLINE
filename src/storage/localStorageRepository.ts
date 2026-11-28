import type { Task } from '../types'
import type { LoadResult, TaskRepository } from './TaskRepository'
import { CURRENT_VERSION, parseStored } from './schema'

export const STORAGE_KEY = 'taskline:v1'

function storageWorks(storage: Storage | undefined): storage is Storage {
  if (!storage) return false
  try {
    const probe = '__taskline_probe__'
    storage.setItem(probe, '1')
    storage.removeItem(probe)
    return true
  } catch {
    return false
  }
}

function defaultStorage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    // Some browsers throw just from reading window.localStorage when it is blocked.
    return undefined
  }
}

/** Keeps tasks in the browser's localStorage. */
export function createLocalStorageRepository(storage: Storage | undefined = defaultStorage(), key = STORAGE_KEY): TaskRepository {
  const available = storageWorks(storage)

  return {
    load(): LoadResult {
      if (!available) return { tasks: [], status: 'unavailable' }
      const raw = storage.getItem(key)
      if (raw === null) return { tasks: [], status: 'ok' }
      try {
        const tasks = parseStored(JSON.parse(raw))
        if (tasks) return { tasks, status: 'ok' }
      } catch {
        // Not valid JSON: handled below like any other damaged data.
      }
      // Keep the damaged data so nothing is lost, then start clean.
      try {
        storage.setItem(`${key}:backup-${Date.now()}`, raw)
        storage.removeItem(key)
      } catch {
        // If even the backup fails there is nothing more we can do safely.
      }
      return { tasks: [], status: 'recovered' }
    },

    save(tasks: Task[]): boolean {
      if (!available) return false
      try {
        storage.setItem(key, JSON.stringify({ version: CURRENT_VERSION, tasks }))
        return true
      } catch {
        // Quota exceeded or storage revoked mid-session.
        return false
      }
    },
  }
}
