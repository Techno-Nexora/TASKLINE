import { forwardRef, useState } from 'react'
import { PlusIcon } from './Icons'

/** Desktop: the always-visible "add a task" bar. Enter adds; focus stays for the next one. */
export const AddTaskForm = forwardRef<HTMLInputElement, { onAdd: (title: string, due: string | null) => boolean }>(function AddTaskForm({ onAdd }, ref) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [error, setError] = useState(false)

  return (
    <form
      className={`add${error ? ' add--error' : ''}`}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (onAdd(title, due || null)) {
          setTitle('')
          setDue('')
          setError(false)
        } else {
          setError(true)
        }
        if (ref && typeof ref !== 'function') ref.current?.focus()
      }}
    >
      <div className="add__shell">
        <span className="add__icon" aria-hidden="true">
          <PlusIcon />
        </span>
        <label className="sr-only" htmlFor="add-title">
          Task title
        </label>
        <input
          ref={ref}
          id="add-title"
          className="add__title"
          placeholder="Add a task, e.g. Send invoice to Acme"
          autoComplete="off"
          enterKeyHint="done"
          value={title}
          aria-invalid={error || undefined}
          aria-describedby={error ? 'add-error' : undefined}
          onChange={(e) => {
            setTitle(e.target.value)
            setError(false)
          }}
        />
        <label className="sr-only" htmlFor="add-due">
          Due date (optional)
        </label>
        <input id="add-due" type="date" className="field field--date" value={due} onChange={(e) => setDue(e.target.value)} />
        <button type="submit" className="btn btn--primary">
          Add task
        </button>
      </div>
      {error && (
        <p id="add-error" className="error-text" role="alert">
          Give the task a title first.
        </p>
      )}
    </form>
  )
})
