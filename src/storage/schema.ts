import { z } from 'zod'
import type { Task } from '../types'

/** What a saved task must look like. Anything else is treated as damaged data. */
export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(500),
  due: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable(),
  done: z.boolean(),
  createdAt: z.number(),
  completedAt: z.number().nullable(),
})

export const CURRENT_VERSION = 1

export const StoredSchema = z.object({
  version: z.literal(CURRENT_VERSION),
  tasks: z.array(TaskSchema),
})

/** A backup file made by "Export tasks". */
export const BackupSchema = z.object({
  app: z.literal('taskline'),
  version: z.number(),
  exportedAt: z.string(),
  tasks: z.array(TaskSchema),
})

/**
 * Brings older saved shapes up to the current one.
 * Version 0 was a bare array of tasks; it is wrapped and given defaults.
 */
export function migrate(raw: unknown): unknown {
  if (Array.isArray(raw)) {
    return {
      version: CURRENT_VERSION,
      tasks: raw.map((t) => ({ completedAt: null, createdAt: Date.now(), due: null, ...t })),
    }
  }
  return raw
}

export function parseStored(raw: unknown): Task[] | null {
  const result = StoredSchema.safeParse(migrate(raw))
  return result.success ? result.data.tasks : null
}
