import type { Task } from '../types'

/**
 * How the app loads and saves tasks. The UI only ever talks to this interface,
 * so v1 can use the browser's storage and a later version can swap in a server
 * (for example Supabase) without touching any screen.
 */
export interface TaskRepository {
  load(): LoadResult
  save(tasks: Task[]): boolean
}

export type LoadStatus =
  /** Tasks loaded normally (or there were none yet). */
  | 'ok'
  /** Saved data was damaged. A copy was kept and the app started clean. */
  | 'recovered'
  /** The browser blocks storage (often private browsing). Nothing will be kept. */
  | 'unavailable'

export interface LoadResult {
  tasks: Task[]
  status: LoadStatus
}
