import type { Counts } from '../state/selectors'
import type { View } from '../types'

const VIEWS: View[] = ['all', 'today', 'upcoming', 'overdue', 'done']
const SHORT: Record<View, string> = { all: 'All', today: 'Today', upcoming: 'Upcoming', overdue: 'Overdue', done: 'Done' }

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
