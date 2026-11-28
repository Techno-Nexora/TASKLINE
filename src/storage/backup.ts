import type { Task } from '../types'
import { BackupSchema, CURRENT_VERSION } from './schema'

/** Turns tasks into the text of a backup file. */
export function serializeBackup(tasks: Task[], now = new Date()): string {
  return JSON.stringify({ app: 'taskline', version: CURRENT_VERSION, exportedAt: now.toISOString(), tasks }, null, 2)
}

/** Reads a backup file. Throws a friendly message when the file isn't a Taskline backup. */
export function parseBackup(text: string): Task[] {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('That file isn’t a Taskline backup.')
  }
  const result = BackupSchema.safeParse(data)
  if (!result.success) throw new Error('That file isn’t a Taskline backup, or it is damaged.')
  return result.data.tasks
}

/** Starts a download of the backup file in the browser. */
export function downloadBackup(tasks: Task[], today: string): void {
  const blob = new Blob([serializeBackup(tasks)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `taskline-backup-${today}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
