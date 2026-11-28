import type { UndoInfo } from '../state/useTasks'
import { UNDO_MS } from '../state/useTasks'
import { WarningIcon } from './Icons'

/** The "Deleted … Undo" message with a bar that drains as time runs out. */
export function UndoToast({ undo, onUndo }: { undo: UndoInfo | null; onUndo: () => void }) {
  return (
    <div aria-live="polite" aria-atomic="true">
      {undo && (
        <div className="toast" key={undo.key} role="status">
          <div className="toast__row">
            <span className="toast__msg">{undo.message}</span>
            <button type="button" className="toast__undo" onClick={onUndo}>
              Undo
            </button>
          </div>
          <div className="toast__bar" aria-hidden="true" style={{ animationDuration: `${UNDO_MS}ms` }} />
        </div>
      )}
    </div>
  )
}

export type StorageProblem = 'unavailable' | 'recovered' | 'failed'

const COPY: Record<StorageProblem, { title: string; body: string }> = {
  unavailable: {
    title: 'This browser isn’t saving your tasks',
    body: 'Storage is blocked, often in private browsing. Export a backup before you close this tab, or open Taskline in a normal window.',
  },
  failed: {
    title: 'Your latest changes couldn’t be saved',
    body: 'The browser refused to store more data. Export a backup to keep your tasks safe.',
  },
  recovered: {
    title: 'We couldn’t read your saved tasks',
    body: 'The saved data was damaged, so Taskline started fresh. A copy of the old data was kept in this browser.',
  },
}

export function StorageBanner({ problem, onExport, onDismiss }: { problem: StorageProblem; onExport: () => void; onDismiss: () => void }) {
  const { title, body } = COPY[problem]
  return (
    <div className="banner" role="alert">
      <span className="banner__icon">
        <WarningIcon />
      </span>
      <div className="banner__text">
        <span className="banner__title">{title}</span>
        <span className="banner__body">{body}</span>
      </div>
      <div className="banner__actions">
        {problem !== 'recovered' && (
          <button type="button" className="btn btn--primary btn--sm" onClick={onExport}>
            Export backup
          </button>
        )}
        <button type="button" className="btn btn--secondary btn--sm" onClick={onDismiss}>
          Got it
        </button>
      </div>
    </div>
  )
}
