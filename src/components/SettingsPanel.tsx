import { useRef, useState, type ReactNode } from 'react'
import type { ThemePref } from '../types'
import { useDialog } from '../hooks/useDialog'
import { BackIcon, CloseIcon, DeviceIcon, MoonIcon, SunIcon } from './Icons'

interface Props {
  isPhone: boolean
  theme: ThemePref
  onTheme: (t: ThemePref) => void
  total: number
  doneCount: number
  onExport: () => void
  onImport: (file: File) => Promise<string>
  onClearCompleted: () => void
  onDeleteAll: () => void
  onShortcuts: () => void
  onClose: () => void
}

/** Settings: a drawer on desktop, a full screen on phones. */
export function SettingsPanel(props: Props) {
  const { isPhone, theme, total, doneCount } = props
  const ref = useDialog<HTMLDivElement>(props.onClose)
  const fileRef = useRef<HTMLInputElement>(null)
  const [confirming, setConfirming] = useState(false)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  // A plain function (not a component) so focus isn't lost when the panel re-renders.
  const section = (title: string, children: ReactNode) =>
    isPhone ? (
      <section className="card" key={title}>
        <h3 className="settings__heading">{title}</h3>
        {children}
      </section>
    ) : (
      <section className="settings__section" key={title}>
        <h3 className="settings__heading">{title}</h3>
        {children}
      </section>
    )

  const themes: { value: ThemePref; label: string; icon: ReactNode }[] = [
    { value: 'light', label: 'Light', icon: <SunIcon size={16} /> },
    { value: 'dark', label: 'Dark', icon: <MoonIcon size={16} /> },
    { value: 'system', label: 'Device', icon: <DeviceIcon size={16} /> },
  ]

  const body = (
    <>
      {section('Appearance', <>
        <div className="segmented" role="group" aria-label="Theme">
          {themes.map((t) => (
            <button key={t.value} type="button" aria-pressed={theme === t.value} onClick={() => props.onTheme(t.value)}>
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
        <span className="setting__desc">Device follows your phone or computer setting.</span>
      </>)}

      {section('Backup', <>
        <div className="setting">
          <div className="setting__text">
            <span className="setting__name">Export tasks</span>
            <span className="setting__desc">Download every task as a .json file</span>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={props.onExport} disabled={!total}>
            Export
          </button>
        </div>
        <div className="setting">
          <div className="setting__text">
            <span className="setting__name">Import tasks</span>
            <span className="setting__desc">Add tasks from a Taskline backup file</span>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => fileRef.current?.click()}>
            Choose file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            data-testid="import-input"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                setMessage({ text: await props.onImport(file), error: false })
              } catch (err) {
                setMessage({ text: (err as Error).message, error: true })
              }
            }}
          />
        </div>
        {message && (
          <span className={`settings__msg${message.error ? ' settings__msg--error' : ''}`} role={message.error ? 'alert' : 'status'}>
            {message.text}
          </span>
        )}
      </>)}

      {section('Tasks', <>
        <div className="setting">
          <div className="setting__text">
            <span className="setting__name">Clear completed</span>
            <span className="setting__desc">{doneCount ? `${doneCount} completed ${doneCount === 1 ? 'task' : 'tasks'} will be removed` : 'No completed tasks right now'}</span>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={props.onClearCompleted} disabled={!doneCount}>
            Clear
          </button>
        </div>
        <div className="setting">
          <div className="setting__text">
            <span className="setting__name">Delete all tasks</span>
            <span className="setting__desc">Removes everything from this device</span>
          </div>
          <button type="button" className="btn btn--danger btn--sm" onClick={() => setConfirming(true)} disabled={!total || confirming}>
            Delete all
          </button>
        </div>
        {confirming && (
          <div className="confirm" role="alertdialog" aria-labelledby="confirm-text">
            <span id="confirm-text">
              Delete all {total} {total === 1 ? 'task' : 'tasks'}? You can undo this for a few seconds.
            </span>
            <div className="confirm__actions">
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setConfirming(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--danger-solid btn--sm"
                onClick={() => {
                  setConfirming(false)
                  props.onDeleteAll()
                }}
              >
                Delete all
              </button>
            </div>
          </div>
        )}
      </>)}

      {!isPhone &&
        section('Shortcuts', <>
          <div className="setting">
            <div className="setting__text">
              <span className="setting__name">Keyboard shortcuts</span>
              <span className="setting__desc">
                Press <kbd>?</kbd> anywhere to see them
              </span>
            </div>
            <button type="button" className="btn btn--secondary btn--sm" onClick={props.onShortcuts}>
              View
            </button>
          </div>
        </>)}
      <p className="settings__foot">Taskline v1.0 · Your tasks never leave this {isPhone ? 'phone' : 'browser'}.</p>
    </>
  )

  if (isPhone) {
    return (
      <div ref={ref} className="screen" role="dialog" aria-modal="true" aria-labelledby="settings-title" tabIndex={-1}>
        <div className="screen__bar">
          <button type="button" className="icon-btn" aria-label="Back to tasks" onClick={props.onClose} style={{ color: 'var(--ink)' }}>
            <BackIcon />
          </button>
          <h1 id="settings-title" className="screen__title">
            Settings
          </h1>
        </div>
        <div className="screen__body">{body}</div>
      </div>
    )
  }

  return (
    <>
      <div className="scrim" onClick={props.onClose} aria-hidden="true" />
      <aside ref={ref} className="dialog drawer" role="dialog" aria-modal="true" aria-labelledby="settings-title" tabIndex={-1}>
        <div className="dialog__head" style={{ paddingBottom: 16 }}>
          <h2 id="settings-title" className="dialog__title" style={{ fontSize: 24 }}>
            Settings
          </h2>
          <button type="button" className="icon-btn" aria-label="Close settings" onClick={props.onClose}>
            <CloseIcon />
          </button>
        </div>
        {body}
      </aside>
    </>
  )
}
