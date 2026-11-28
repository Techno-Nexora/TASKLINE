import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { SortKey, View } from './types'
import type { TaskRepository } from './storage/TaskRepository'
import { useTasks } from './state/useTasks'
import { buildSections, countByView, progress, statusOf, VIEW_LABEL } from './state/selectors'
import { useToday } from './hooks/useToday'
import { useTheme } from './hooks/useTheme'
import { PHONE_QUERY, useMediaQuery } from './hooks/useMediaQuery'
import { greeting, longDate } from './lib/dateUtils'
import { downloadBackup, parseBackup } from './storage/backup'
import { MobileHeader } from './components/Header'
import { FilterChips } from './components/Filters'
import { Overview, Sidebar, TopBar } from './components/Shell'
import { AddTaskForm } from './components/AddTaskForm'
import { SearchBox, SortSelect } from './components/Toolbar'
import { TaskSections } from './components/TaskSections'
import { StorageBanner, UndoToast, type StorageProblem } from './components/Notices'
import { ActionSheet, TaskSheet } from './components/Sheets'
import { SettingsPanel } from './components/SettingsPanel'
import { ShortcutsDialog } from './components/ShortcutsDialog'
import { MobileSearch } from './components/MobileSearch'
import { PlusIcon } from './components/Icons'
import { FirstRunTips } from './components/FirstRunTips'

const VIEWS: View[] = ['all', 'today', 'upcoming', 'overdue', 'done']

type Sheet = { kind: 'new' } | { kind: 'edit'; id: string } | { kind: 'actions'; id: string } | null

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  if (!el) return false
  if (el.isContentEditable) return true
  if (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true
  return el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes((el as HTMLInputElement).type)
}

export default function App({ repo }: { repo: TaskRepository }) {
  const api = useTasks(repo)
  const { tasks } = api
  const today = useToday()
  const theme = useTheme()
  const isPhone = useMediaQuery(PHONE_QUERY)

  const [view, setView] = useState<View>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('due')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [sheet, setSheet] = useState<Sheet>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const addRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  // Phone search is its own screen; leaving it clears the search.
  const activeQuery = isPhone && !searchOpen ? '' : query
  const sections = useMemo(() => buildSections(tasks, { view: isPhone && searchOpen ? 'all' : view, today, query: activeQuery, sort }), [tasks, view, today, activeQuery, sort, isPhone, searchOpen])
  const counts = useMemo(() => countByView(tasks, today), [tasks, today])
  const prog = progress(tasks)
  const openCount = counts.all
  const celebrate = !activeQuery.trim() && tasks.length > 0 && openCount === 0 && (view === 'all' || view === 'today')
  const resultCount = sections.reduce((n, s) => n + s.tasks.length, 0)

  const summary = (() => {
    if (!tasks.length) return 'Plan your day in seconds. Everything stays on this device.'
    if (view === 'done') return `${counts.done} done · ${openCount} still open`
    if (view === 'today') return `${counts.today} due today${counts.overdue ? ` · ${counts.overdue} overdue` : ''}`
    if (view === 'upcoming') return `${counts.upcoming} coming up`
    if (view === 'overdue') return counts.overdue ? `${counts.overdue} past due` : 'Nothing overdue'
    return `${openCount} open · ${counts.overdue} overdue · ${counts.today} due today`
  })()
  const title = !tasks.length && view === 'all' ? 'Welcome to Taskline' : VIEW_LABEL[view]

  const storageProblem: StorageProblem | null =
    api.loadStatus === 'unavailable' ? 'unavailable' : api.loadStatus === 'recovered' ? 'recovered' : !api.saved ? 'failed' : null

  const sheetTask = sheet && sheet.kind !== 'new' ? tasks.find((t) => t.id === sheet.id) ?? null : null

  const changeView = useCallback((v: View) => {
    setView(v)
    setEditingId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const exportBackup = useCallback(() => downloadBackup(tasks, today), [tasks, today])

  const importFile = useCallback(
    async (file: File) => {
      const incoming = parseBackup(await file.text())
      const n = api.importTasks(incoming)
      return n ? `Imported ${n} ${n === 1 ? 'task' : 'tasks'}.` : 'Every task in that file is already here.'
    },
    [api],
  )

  const startNew = useCallback(() => {
    if (isPhone) setSheet({ kind: 'new' })
    else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      addRef.current?.focus()
    }
  }, [isPhone])

  const openSearch = useCallback(() => {
    if (isPhone) setSearchOpen(true)
    else searchRef.current?.focus()
  }, [isPhone])

  // App-wide keyboard shortcuts.
  const anyDialog = !!sheet || settingsOpen || shortcutsOpen
  // Everything behind an open dialog is hidden from keyboards and screen readers.
  const overlayOpen = anyDialog || (isPhone && searchOpen)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey
      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey && !isTyping(e.target)) {
        if (api.undo) {
          e.preventDefault()
          api.undoLast()
        }
        return
      }
      if (mod || e.altKey || isTyping(e.target) || anyDialog) return
      if (e.key === '?') {
        e.preventDefault()
        setShortcutsOpen(true)
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        startNew()
      } else if (e.key === '/') {
        e.preventDefault()
        openSearch()
      } else if (e.key >= '1' && e.key <= '5') {
        changeView(VIEWS[Number(e.key) - 1])
      } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !(e.target as HTMLElement)?.closest?.('[data-task-row]')) {
        const rows = document.querySelectorAll<HTMLElement>('[data-task-row]')
        if (rows.length) {
          e.preventDefault()
          ;(e.key === 'ArrowDown' ? rows[0] : rows[rows.length - 1]).focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [api, anyDialog, startNew, openSearch, changeView])

  const list = (
    <TaskSections
      sections={sections}
      view={isPhone && searchOpen ? 'all' : view}
      today={today}
      query={activeQuery}
      isPhone={isPhone}
      editingId={isPhone ? null : editingId}
      celebrate={celebrate && !(isPhone && searchOpen)}
      onToggle={api.toggle}
      onRemove={api.remove}
      onStartEdit={setEditingId}
      onSaveEdit={(id, t, d) => {
        const ok = api.edit(id, t, d)
        if (ok) {
          setEditingId(null)
          requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-task-id="${id}"] [data-task-row]`)?.focus())
        }
        return ok
      }}
      onCancelEdit={() => {
        const id = editingId
        setEditingId(null)
        requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-task-id="${id}"] [data-task-row]`)?.focus())
      }}
      onMore={(id) => setSheet({ kind: 'actions', id })}
      onClearCompleted={api.clearCompleted}
      onClearSearch={() => setQuery('')}
    />
  )

  const banner = storageProblem && !bannerDismissed && <StorageBanner problem={storageProblem} onExport={exportBackup} onDismiss={() => setBannerDismissed(true)} />

  const overdueCallout = view === 'today' && counts.overdue > 0 && !activeQuery && (
    <div className="callout">
      <span className="dot" aria-hidden="true" />
      <span className="callout__text">
        <b>
          {counts.overdue} overdue {counts.overdue === 1 ? 'task' : 'tasks'}
        </b>{' '}
        also {counts.overdue === 1 ? 'needs' : 'need'} attention.
      </span>
      <button type="button" className="btn btn--link" onClick={() => changeView('overdue')}>
        Show overdue
      </button>
    </div>
  )

  const firstRunTips = !tasks.length && view === 'all' && <FirstRunTips />

  return (
    <div className={isPhone ? 'app app--phone has-fab' : 'app app--desktop'}>
      <a className="skip-link" href="#tasks">
        Skip to tasks
      </a>
      <div className="app__page" inert={overlayOpen || undefined}>
      {isPhone ? (
        <>
          <MobileHeader date={longDate(today)} title={title} summary={summary} done={prog.done} total={prog.total} percent={prog.percent} saved={api.saved} onSearch={() => setSearchOpen(true)} onSettings={() => setSettingsOpen(true)} />
          {banner && <div className="m-banner">{banner}</div>}
          <FilterChips view={view} counts={counts} onChange={changeView} />
          <main id="tasks" className="m-main" tabIndex={-1}>
            {overdueCallout}
            {!searchOpen && list}
            {firstRunTips}
          </main>
          <div className="fab">
            <button type="button" className="btn btn--primary btn--block" onClick={() => setSheet({ kind: 'new' })}>
              <PlusIcon size={20} />
              {tasks.length ? 'Add task' : 'Add your first task'}
            </button>
          </div>
        </>
      ) : (
        <div className="shell">
          <Sidebar view={view} counts={counts} saved={api.saved} onChange={changeView} onNew={startNew} />
          <div className="workspace">
            <TopBar
              date={longDate(today)}
              title={title}
              search={<SearchBox ref={searchRef} query={query} onQuery={setQuery} />}
              theme={theme.resolved}
              onToggleTheme={() => theme.setPref(theme.resolved === 'dark' ? 'light' : 'dark')}
              onShortcuts={() => setShortcutsOpen(true)}
              onSettings={() => setSettingsOpen(true)}
            />
            <main id="tasks" className="main" tabIndex={-1}>
              {banner}
              <Overview greeting={greeting()} summary={summary} done={prog.done} total={prog.total} percent={prog.percent} counts={counts} view={view} onChange={changeView} />
              <AddTaskForm ref={addRef} onAdd={api.add} />
              {tasks.length > 0 && (
                <div className="listbar">
                  {query.trim() && resultCount > 0 ? (
                    <p className="results-note" role="status">
                      {resultCount} {resultCount === 1 ? 'task matches' : 'tasks match'} “{query.trim()}” ·{' '}
                      <button type="button" className="btn btn--link btn--inline" onClick={() => setQuery('')}>
                        Clear search
                      </button>
                    </p>
                  ) : (
                    <p className="listbar__count">
                      Showing {resultCount} {resultCount === 1 ? 'task' : 'tasks'}
                    </p>
                  )}
                  <SortSelect sort={sort} onSort={setSort} />
                </div>
              )}
              {overdueCallout}
              {list}
              {firstRunTips}
            </main>
          </div>
        </div>
      )}
      </div>

      {isPhone && searchOpen && (
        <MobileSearch
          query={query}
          sort={sort}
          onQuery={setQuery}
          onSort={setSort}
          resultCount={resultCount}
          onClose={() => {
            setSearchOpen(false)
            setQuery('')
          }}
        >
          {query.trim() ? list : <p className="results-note">Type to search all your tasks.</p>}
        </MobileSearch>
      )}

      {sheet?.kind === 'new' && <TaskSheet task={null} today={today} onSave={api.add} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'edit' && sheetTask && (
        <TaskSheet
          task={sheetTask}
          today={today}
          onSave={(t, d) => api.edit(sheetTask.id, t, d)}
          onDelete={() => {
            setSheet(null)
            api.remove(sheetTask.id)
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {isPhone && sheet?.kind === 'actions' && sheetTask && (
        <ActionSheet
          task={sheetTask}
          status={statusOf(sheetTask, today)}
          today={today}
          onEdit={() => setSheet({ kind: 'edit', id: sheetTask.id })}
          onToggle={() => {
            setSheet(null)
            api.toggle(sheetTask.id)
          }}
          onMove={(due) => {
            setSheet(null)
            api.setDue(sheetTask.id, due)
          }}
          onDelete={() => {
            setSheet(null)
            api.remove(sheetTask.id)
          }}
          onClose={() => setSheet(null)}
        />
      )}
      {settingsOpen && (
        <SettingsPanel
          isPhone={isPhone}
          theme={theme.pref}
          onTheme={theme.setPref}
          total={tasks.length}
          doneCount={counts.done}
          onExport={exportBackup}
          onImport={importFile}
          onClearCompleted={api.clearCompleted}
          onDeleteAll={api.removeAll}
          onShortcuts={() => {
            setSettingsOpen(false)
            setShortcutsOpen(true)
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {shortcutsOpen && <ShortcutsDialog onClose={() => setShortcutsOpen(false)} />}
      <UndoToast undo={api.undo} onUndo={api.undoLast} />
    </div>
  )
}
