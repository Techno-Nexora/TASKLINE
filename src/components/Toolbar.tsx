import { forwardRef } from 'react'
import type { SortKey } from '../types'
import { CloseIcon, SearchIcon } from './Icons'

const SORT_LABEL: Record<SortKey, string> = { due: 'Due date', newest: 'Newest first', az: 'A to Z' }

/** Desktop: the search box in the top bar. Press / to jump here, Esc to clear. */
export const SearchBox = forwardRef<HTMLInputElement, { query: string; onQuery: (q: string) => void }>(function SearchBox({ query, onQuery }, ref) {
  return (
    <div className="search topbar__search" role="search">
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
        <button type="button" className="icon-btn search__clear" aria-label="Clear search" onClick={() => onQuery('')}>
          <CloseIcon size={16} />
        </button>
      ) : (
        <kbd aria-hidden="true">/</kbd>
      )}
    </div>
  )
})

/** Desktop: the sort menu above the list. */
export function SortSelect({ sort, onSort }: { sort: SortKey; onSort: (s: SortKey) => void }) {
  return (
    <div className="sort">
      <label htmlFor="sort">Sort</label>
      <select id="sort" className="field field--sm" value={sort} onChange={(e) => onSort(e.target.value as SortKey)}>
        {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
          <option key={k} value={k}>
            {SORT_LABEL[k]}
          </option>
        ))}
      </select>
    </div>
  )
}
