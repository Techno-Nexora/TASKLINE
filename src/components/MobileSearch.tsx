import type { ReactNode } from 'react'
import type { SortKey } from '../types'
import { useDialog } from '../hooks/useDialog'
import { BackIcon, CloseIcon, SearchIcon } from './Icons'

const SORTS: [SortKey, string][] = [
  ['due', 'Due date'],
  ['newest', 'Newest'],
  ['az', 'A to Z'],
]

/** Phone: full-screen search with sort chips. Results are the normal task rows. */
export function MobileSearch({
  query,
  sort,
  onQuery,
  onSort,
  onClose,
  resultCount,
  children,
}: {
  query: string
  sort: SortKey
  onQuery: (q: string) => void
  onSort: (s: SortKey) => void
  onClose: () => void
  resultCount: number
  children: ReactNode
}) {
  const ref = useDialog<HTMLDivElement>(onClose, '#m-search-input')
  return (
    <div ref={ref} className="screen" role="dialog" aria-modal="true" aria-label="Search tasks" tabIndex={-1}>
      <div className="m-search" role="search">
        <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}>
          <BackIcon />
        </button>
        <div className="search">
          <SearchIcon />
          <label className="sr-only" htmlFor="m-search-input">
            Search tasks
          </label>
          <input id="m-search-input" type="search" placeholder="Search tasks" autoComplete="off" enterKeyHint="search" value={query} onChange={(e) => onQuery(e.target.value)} />
          {query && (
            <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => onQuery('')} style={{ width: 36, height: 36, color: '#475569' }}>
              <CloseIcon size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="m-sort" role="group" aria-label="Sort">
        <span>Sort</span>
        {SORTS.map(([k, label]) => (
          <button key={k} type="button" className="chip" aria-pressed={sort === k} onClick={() => onSort(k)}>
            {label}
          </button>
        ))}
      </div>
      <div className="m-main" style={{ paddingTop: 6 }}>
        {query.trim() && (
          <p className="results-note" role="status" style={{ margin: '0 4px' }}>
            {resultCount} {resultCount === 1 ? 'task matches' : 'tasks match'} “{query.trim()}”
          </p>
        )}
        {children}
      </div>
    </div>
  )
}
