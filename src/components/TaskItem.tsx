import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Status, Task } from '../types'
import { dueLabel } from '../lib/dateUtils'
import { CalendarIcon, DotsIcon, PencilIcon, TrashIcon } from './Icons'
import { Highlight } from './Highlight'

/** How long the tick shows on the row before the task moves to Completed. */
const COMPLETE_DELAY_MS = 380
const LEAVE_MS = 200
const SWIPE_DELETE_PX = 96

export function DuePill({ due, status, today }: { due: string; status: Status; today: string }) {
  return (
    <span className="pill" data-status={status}>
      <CalendarIcon />
      {dueLabel(due, today)}
    </span>
  )
}

interface Props {
  task: Task
  status: Status
  today: string
  query: string
  isPhone: boolean
  isEditing: boolean
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onStartEdit: (id: string) => void
  onSaveEdit: (id: string, title: string, due: string | null) => boolean
  onCancelEdit: () => void
  onMore: (id: string) => void
}

export function TaskItem(props: Props) {
  const { task, status, today, query, isPhone, isEditing } = props
  const [completing, setCompleting] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [offset, setOffset] = useState(0)
  const timers = useRef<number[]>([])
  const swipe = useRef<{ x: number; y: number; active: boolean; decided: boolean; moved: boolean } | null>(null)

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  const toggle = () => {
    if (task.done) return props.onToggle(task.id)
    if (completing) return
    setCompleting(true)
    later(() => {
      setCompleting(false)
      props.onToggle(task.id)
    }, COMPLETE_DELAY_MS)
  }

  const remove = () => {
    if (leaving) return
    setLeaving(true)
    later(() => props.onRemove(task.id), LEAVE_MS)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'checkbox') return
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-task-row]'))
    const i = rows.indexOf(e.currentTarget)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      rows[i + (e.key === 'ArrowDown' ? 1 : -1)]?.focus()
    } else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
      if (e.key === 'Enter' && target.tagName === 'BUTTON') return
      e.preventDefault()
      if (isPhone) props.onMore(task.id)
      else props.onStartEdit(task.id)
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      ;(rows[i + 1] ?? rows[i - 1])?.focus()
      remove()
    } else if (e.key === ' ' && target === e.currentTarget) {
      e.preventDefault()
      toggle()
    }
  }

  // Swipe left to delete, on touch screens only.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!isPhone || e.pointerType === 'mouse') return
    swipe.current = { x: e.clientX, y: e.clientY, active: false, decided: false, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = swipe.current
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (!s.decided) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        s.decided = true
        s.active = true
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          // Some browsers refuse capture for synthetic pointers; the swipe still works.
        }
      } else if (Math.abs(dy) > 10) {
        swipe.current = null
        return
      }
    }
    if (s.active) {
      s.moved = true
      setOffset(Math.min(0, dx))
    }
  }
  const onPointerEnd = () => {
    const s = swipe.current
    swipe.current = null
    if (!s?.active) return
    if (offset < -SWIPE_DELETE_PX) {
      setOffset(-window.innerWidth)
      setLeaving(true)
      later(() => props.onRemove(task.id), LEAVE_MS)
    } else {
      setOffset(0)
    }
    if (s.moved) {
      // Stop the tap that ends a swipe from also ticking the task.
      const block = (ev: Event) => ev.preventDefault()
      window.addEventListener('click', block, { capture: true, once: true })
      later(() => window.removeEventListener('click', block, { capture: true }), 50)
    }
  }

  if (isEditing && !isPhone) {
    return (
      <li className="task" data-task-id={task.id}>
        <EditForm task={task} onSave={(t, d) => props.onSaveEdit(task.id, t, d)} onCancel={props.onCancelEdit} />
      </li>
    )
  }

  const checkboxId = `task-${task.id}`
  const classes = ['task', task.done && 'task--done', completing && 'task--completing', leaving && 'task--leaving', offset < 0 && 'task--swiping']
    .filter(Boolean)
    .join(' ')

  return (
    <li className={classes} data-task-id={task.id} data-status={status}>
      {isPhone && (
        <div className="task__swipe" aria-hidden="true">
          <TrashIcon /> Delete
        </div>
      )}
      <div
        className="task__card"
        data-task-row=""
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        style={offset ? { transform: `translateX(${offset}px)` } : undefined}
      >
        <span className="task__check">
          <input id={checkboxId} type="checkbox" className="chk" checked={task.done || completing} onChange={toggle} />
        </span>
        <label htmlFor={checkboxId} className="task__body">
          <span className="task__title">
            <Highlight text={task.title} query={query} />
          </span>
          {task.due && !task.done && <DuePill due={task.due} status={status} today={today} />}
          <span className="sr-only">{task.done ? ', completed' : ''}</span>
        </label>
        {isPhone ? (
          <button type="button" className="icon-btn" aria-label={`More actions for ${task.title}`} onClick={() => props.onMore(task.id)}>
            <DotsIcon />
          </button>
        ) : (
          <div className="task__acts">
            <button type="button" className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => props.onStartEdit(task.id)}>
              <PencilIcon />
            </button>
            <button type="button" className="icon-btn icon-btn--danger" aria-label={`Delete ${task.title}`} onClick={remove}>
              <TrashIcon />
            </button>
          </div>
        )}
      </div>
    </li>
  )
}

function EditForm({ task, onSave, onCancel }: { task: Task; onSave: (title: string, due: string | null) => boolean; onCancel: () => void }) {
  const [title, setTitle] = useState(task.title)
  const [due, setDue] = useState(task.due ?? '')
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  return (
    <form
      className={`edit${error ? ' edit--error' : ''}`}
      aria-label={`Edit ${task.title}`}
      onSubmit={(e) => {
        e.preventDefault()
        if (!onSave(title, due || null)) {
          setError(true)
          inputRef.current?.focus()
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onCancel()
        }
      }}
    >
      <label className="sr-only" htmlFor={`edit-title-${task.id}`}>
        Title
      </label>
      <input
        ref={inputRef}
        id={`edit-title-${task.id}`}
        className="field edit__title"
        value={title}
        aria-invalid={error || undefined}
        onChange={(e) => {
          setTitle(e.target.value)
          setError(false)
        }}
      />
      <label className="sr-only" htmlFor={`edit-due-${task.id}`}>
        Due date
      </label>
      <input id={`edit-due-${task.id}`} type="date" className="field field--date" value={due} onChange={(e) => setDue(e.target.value)} />
      <button type="submit" className="btn btn--primary">
        Save
      </button>
      <button type="button" className="btn btn--secondary" onClick={onCancel}>
        Cancel
      </button>
      <p className="edit__hint" role={error ? 'alert' : undefined}>
        {error ? 'A task needs a title.' : 'Enter saves · Esc cancels'}
      </p>
    </form>
  )
}
