import { Fragment } from 'react'
import { useDialog } from '../hooks/useDialog'
import { CloseIcon, KeyboardIcon } from './Icons'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const MOD = isMac ? '⌘' : 'Ctrl'

const GROUPS: { title: string; items: [string, string[]][] }[] = [
  {
    title: 'Tasks',
    items: [
      ['New task', ['N']],
      ['Edit selected task', ['E']],
      ['Tick or untick', ['Space']],
      ['Delete selected task', ['Del']],
      ['Undo', [MOD, 'Z']],
    ],
  },
  {
    title: 'Moving around',
    items: [
      ['Search', ['/']],
      ['Next / previous task', ['↓', '↑']],
      ['Switch view', ['1', '–', '5']],
      ['Close or cancel', ['Esc']],
      ['Show this panel', ['?']],
    ],
  },
]

export function ShortcutsDialog({ onClose }: { onClose: () => void }) {
  const ref = useDialog<HTMLDivElement>(onClose)
  return (
    <>
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div ref={ref} className="dialog modal" role="dialog" aria-modal="true" aria-labelledby="keys-title" tabIndex={-1}>
        <div className="modal__stripe" />
        <div className="modal__body">
          <div className="dialog__head">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="tip__icon" data-status="upcoming" aria-hidden="true" style={{ width: 40, height: 40 }}>
                <KeyboardIcon />
              </span>
              <h2 id="keys-title" className="dialog__title">
                Keyboard shortcuts
              </h2>
            </div>
            <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>
          <div className="keys">
            {GROUPS.map((g) => (
              <div key={g.title} className="keys__group">
                <h3 className="keys__heading">{g.title}</h3>
                {g.items.map(([label, keys]) => (
                  <div key={label} className="keys__row">
                    <span>{label}</span>
                    <span className="keys__combo">
                      {keys.map((k, i) => (
                        <Fragment key={i}>{k === '–' ? <span>–</span> : <kbd>{k}</kbd>}</Fragment>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <p className="setting__desc" style={{ margin: 0 }}>
            Every action also works with a mouse or a tap. Shortcuts pause while you type in a field.
          </p>
        </div>
      </div>
    </>
  )
}
