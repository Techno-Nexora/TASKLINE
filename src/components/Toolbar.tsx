import { forwardRef } from 'react'
import type { SortKey } from '../types'
import { CloseIcon, SearchIcon } from './Icons'

interface Props {
  query: string
  sort: SortKey
  onQuery: (q: string) => void
  onSort: (s: SortKey) => void
}

const SORT_LABEL: Record<SortKey, string> = { due: 'Due date', newest: 'Newest first', az: 'A to Z' }

/** Desktop: search box and sort menu. */
export const Toolbar = forwardRef<HTMLInputElement, Props>(function Toolbar({ query, sort, onQuery, onSort }, ref) {
  return (
    <div className="toolbar" role="search">
      <div className="search">
        <SearchIcon />
        <label className="sr-only" htmlFor="search">
          Search tasks
        </label>
        <input
          ref={ref}
          id="search"
          type="search"
          placeholder="Search tasks"
          autoComplete="off"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.stopPropagation()
              onQuery('')
            }
          }}
        />
        {query ? (
          <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => onQuery('')} style={{ width: 36, height: 36 }}>
            <CloseIcon size={16} />
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </div>
      <div className="sort">
        <label htmlFor="sort">Sort</label>
        <select id="sort" className="field" value={sort} onChange={(e) => onSort(e.target.value as SortKey)}>
          {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
            <option key={k} value={k}>
              {SORT_LABEL[k]}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
})
