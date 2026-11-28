import type { Counts } from '../state/selectors'
import { VIEW_LABEL } from '../state/selectors'
import type { View } from '../types'

const VIEWS: View[] = ['all', 'today', 'upcoming', 'overdue', 'done']
const SHORT: Record<View, string> = { all: 'All', today: 'Today', upcoming: 'Upcoming', overdue: 'Overdue', done: 'Done' }

/** Desktop sidebar. */
export function FilterNav({ view, counts, onChange }: { view: View; counts: Counts; onChange: (v: View) => void }) {
  return (
    <nav className="sidebar" aria-label="Views">
      <div className="sidebar__label">Views</div>
      <ul className="nav">
        {VIEWS.map((v, i) => (
          <li key={v}>
            <button type="button" className="nav__item" data-status={v} aria-current={view === v ? 'page' : undefined} onClick={() => onChange(v)} title={`${VIEW_LABEL[v]} (${i + 1})`}>
              <span className="dot" aria-hidden="true" />
              <span className="nav__name">{VIEW_LABEL[v]}</span>
              <span className={`nav__count${v === 'overdue' && counts.overdue > 0 ? ' nav__count--alert' : ''}`}>
                {counts[v]}
                <span className="sr-only"> tasks</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="sidebar__note">
        Tasks are saved in this browser. Press <kbd>?</kbd> for shortcuts.
      </p>
    </nav>
  )
}

/** Phone filter chips. */
export function FilterChips({ view, counts, onChange }: { view: View; counts: Counts; onChange: (v: View) => void }) {
  return (
    <nav className="m-chips" aria-label="Views">
      {VIEWS.map((v) => (
        <button key={v} type="button" className="chip" data-status={v} aria-pressed={view === v} onClick={() => onChange(v)}>
          {v !== 'all' && view !== v && <span className="dot" aria-hidden="true" />}
          {SHORT[v]} {counts[v]}
        </button>
      ))}
    </nav>
  )
}
