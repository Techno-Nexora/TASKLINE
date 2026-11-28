import { useState } from 'react'
import type { Status, Task } from '../types'
import { addDays, shortDate } from '../lib/dateUtils'
import { useDialog } from '../hooks/useDialog'
import { ArrowRightIcon, CalendarIcon, CheckIcon, CloseIcon, PencilIcon, TrashIcon, UndoIcon } from './Icons'
import { DuePill } from './TaskItem'

/** Phone: the sheet for adding a new task or editing one. */
export function TaskSheet({
  task,
  today,
  onSave,
  onDelete,
  onClose,
}: {
  task: Task | null
  today: string
  onSave: (title: string, due: string | null) => boolean
  onDelete?: () => void
  onClose: () => void
}) {
  const ref = useDialog<HTMLDivElement>(onClose, '#sheet-title-input')
  const [title, setTitle] = useState(task?.title ?? '')
  const [due, setDue] = useState(task ? (task.due ?? '') : today)
  const [error, setError] = useState(false)
  const quick: { label: string; value: string }[] = [
    { label: 'Today', value: today },
    { label: 'Tomorrow', value: addDays(today, 1) },
    { label: 'Next week', value: addDays(today, 7) },
    { label: 'No date', value: '' },
  ]
  const isQuick = quick.some((q) => q.value === due)
  const heading = task ? 'Edit task' : 'New task'

  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="dialog sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-heading" tabIndex={-1}>
        <div className="sheet__grip" aria-hidden="true" />
        <div className="dialog__head">
          <h2 id="sheet-heading" className="dialog__title">
            {heading}
          </h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose} style={{ marginRight: -10 }}>
            <CloseIcon />
          </button>
        </div>
        <form
          noValidate
          style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
          onSubmit={(e) => {
            e.preventDefault()
            if (onSave(title, due || null)) onClose()
            else setError(true)
          }}
        >
          <div className="form-row">
            <label htmlFor="sheet-title-input" className="form-label">
              Title
            </label>
            <input
              id="sheet-title-input"
              className="field"
              placeholder="What needs doing?"
              autoComplete="off"
              enterKeyHint="done"
              value={title}
              aria-invalid={error || undefined}
              aria-describedby={error ? 'sheet-error' : undefined}
              onChange={(e) => {
                setTitle(e.target.value)
                setError(false)
              }}
            />
            {error && (
              <span id="sheet-error" className="error-text" role="alert" style={{ margin: 0 }}>
                Give the task a title first.
              </span>
            )}
          </div>
          <div className="form-row">
            <span id="sheet-due" className="form-label">
              Due date <small>(optional)</small>
            </span>
            <div className="chips" role="group" aria-labelledby="sheet-due">
              {quick.map((q) => (
                <button key={q.label} type="button" className="chip" aria-pressed={due === q.value} onClick={() => setDue(q.value)}>
                  {q.label}
                </button>
              ))}
              {!isQuick && due && (
                <button type="button" className="chip" aria-pressed="true">
                  {shortDate(due, today)}
                </button>
              )}
            </div>
            <label htmlFor="sheet-date" className="form-help">
              Or pick a date
            </label>
            <input id="sheet-date" type="date" className="field field--date" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
          <button type="submit" className="btn btn--primary btn--block">
            {task ? 'Save changes' : 'Add task'}
          </button>
          {task && onDelete && (
            <button type="button" className="btn btn--danger btn--block" style={{ minHeight: 48, marginTop: -6 }} onClick={onDelete}>
              <TrashIcon /> Delete task
            </button>
          )}
        </form>
      </div>
    </>
  )
}

/** Phone: quick actions for one task (from the ⋮ button). */
export function ActionSheet({
  task,
  status,
  today,
  onEdit,
  onToggle,
  onMove,
  onDelete,
  onClose,
}: {
  task: Task
  status: Status
  today: string
  onEdit: () => void
  onToggle: () => void
  onMove: (due: string) => void
  onDelete: () => void
  onClose: () => void
}) {
  const ref = useDialog<HTMLDivElement>(onClose)
  const tomorrow = addDays(today, 1)
  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="dialog sheet actions" role="dialog" aria-modal="true" aria-labelledby="actions-title" tabIndex={-1}>
        <div className="sheet__grip" aria-hidden="true" />
        <div className="actions__head">
          <h2 id="actions-title" className="actions__title">
            {task.title}
          </h2>
          {task.due && !task.done && <DuePill due={task.due} status={status} today={today} />}
        </div>
        <button type="button" className="action" onClick={onEdit}>
          <span className="action__icon" aria-hidden="true">
            <PencilIcon />
          </span>
          Edit task
        </button>
        <button type="button" className="action" data-status="upcoming" onClick={onToggle}>
          <span className="action__icon" aria-hidden="true">
            {task.done ? <UndoIcon /> : <CheckIcon />}
          </span>
          {task.done ? 'Mark as not done' : 'Mark as done'}
        </button>
        {!task.done && task.due !== today && (
          <button type="button" className="action" data-status="today" onClick={() => onMove(today)}>
            <span className="action__icon" aria-hidden="true">
              <CalendarIcon size={18} />
            </span>
            Move to today
          </button>
        )}
        {!task.done && task.due !== tomorrow && (
          <button type="button" className="action" data-status="today" onClick={() => onMove(tomorrow)}>
            <span className="action__icon" aria-hidden="true">
              <ArrowRightIcon />
            </span>
            Move to tomorrow
          </button>
        )}
        <button type="button" className="action action--danger" onClick={onDelete}>
          <span className="action__icon" aria-hidden="true">
            <TrashIcon />
          </span>
          Delete task
        </button>
        <button type="button" className="btn btn--secondary btn--block" style={{ marginTop: 6, minHeight: 52 }} onClick={onClose}>
          Cancel
        </button>
      </div>
    </>
  )
}
