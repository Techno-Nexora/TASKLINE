import type { ReactNode } from 'react'
import type { Counts } from '../state/selectors'
import { VIEW_LABEL } from '../state/selectors'
import type { View } from '../types'
import { CalendarIcon, CheckIcon, ClockIcon, GearIcon, KeyboardIcon, LockIcon, Logo, MoonIcon, PlusIcon, SunIcon, WarningIcon } from './Icons'
import { Progress } from './Header'

const VIEWS: View[] = ['all', 'today', 'upcoming', 'overdue', 'done']

/** Desktop and tablet: the full-height sidebar with the brand, New task and the views. */
export function Sidebar({ view, counts, saved, onChange, onNew }: { view: View; counts: Counts; saved: boolean; onChange: (v: View) => void; onNew: () => void }) {
  return (
    <aside className="side">
      <div className="brand side__brand">
        <Logo size={32} />
        <span>Taskline</span>
      </div>

      <button type="button" className="btn btn--primary side__new" onClick={onNew}>
        <PlusIcon size={18} />
        <span className="side__new-label">New task</span>
        <kbd aria-hidden="true">N</kbd>
      </button>

      <nav className="side__nav" aria-label="Views">
        <div className="side__label">Views</div>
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
      </nav>

      <div className="side__foot">
        <span className={`saved-pill${saved ? '' : ' saved-pill--off'}`} role="status">
          {saved ? 'Saved on this device' : 'Not saved'}
        </span>
        <p className="side__note">
          <LockIcon size={14} />
          <span>
            Private by design. Tasks never leave this browser. Press <kbd>?</kbd> for shortcuts.
          </span>
        </p>
      </div>
    </aside>
  )
}

/** Desktop and tablet: the sticky bar with the page title, search and quick actions. */
export function TopBar({ date, title, search, theme, onToggleTheme, onShortcuts, onSettings }: { date: string; title: string; search: ReactNode; theme: 'light' | 'dark'; onToggleTheme: () => void; onShortcuts: () => void; onSettings: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar__inner">
        <div className="topbar__heading">
          <span className="topbar__date">{date}</span>
          <h1 className="topbar__title">{title}</h1>
        </div>
        <div className="topbar__actions">
          {search}
          <span className="topbar__divider" aria-hidden="true" />
          <button type="button" className="icon-btn" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'} onClick={onToggleTheme}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="icon-btn" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" onClick={onShortcuts}>
            <KeyboardIcon />
          </button>
          <button type="button" className="icon-btn" aria-label="Settings" title="Settings" onClick={onSettings}>
            <GearIcon />
          </button>
        </div>
      </div>
    </header>
  )
}

interface OverviewProps {
  greeting: string
  summary: string
  done: number
  total: number
  percent: number
  counts: Counts
  view: View
  onChange: (v: View) => void
}

/** Desktop and tablet: the gradient progress card and one card per status, in the status colours. */
export function Overview({ greeting, summary, done, total, percent, counts, view, onChange }: OverviewProps) {
  const stats: { v: View; label: string; caption: string; icon: ReactNode }[] = [
    { v: 'overdue', label: 'Overdue', caption: counts.overdue ? 'Needs attention' : 'All caught up', icon: <WarningIcon size={18} /> },
    { v: 'today', label: 'Due today', caption: 'Focus for today', icon: <ClockIcon size={18} /> },
    { v: 'upcoming', label: 'Upcoming', caption: 'Planned ahead', icon: <CalendarIcon size={18} strokeWidth={2} /> },
    { v: 'done', label: 'Completed', caption: total ? `${percent}% of all tasks` : 'Tick tasks to finish', icon: <CheckIcon size={18} /> },
  ]
  return (
    <section className="overview" aria-label="Overview">
      <div className="hero">
        <div className="hero__inner">
          <div className="hero__top">
            <div className="hero__copy">
              <span className="hero__eyebrow">{greeting}</span>
              <p className="hero__summary">{summary}</p>
            </div>
            <div className="hero__percent" aria-hidden="true">
              <b>{percent}%</b>
              <span>complete</span>
            </div>
          </div>
          <Progress done={done} total={total} percent={percent} />
        </div>
      </div>
      {stats.map((s) => (
        <button key={s.v} type="button" className={`stat${view === s.v ? ' stat--active' : ''}`} data-status={s.v === 'done' ? 'done' : s.v} onClick={() => onChange(s.v)} title={`Show ${VIEW_LABEL[s.v].toLowerCase()}`}>
          <span className="stat__head">
            <span className="stat__icon" aria-hidden="true">
              {s.icon}
            </span>
            <span className="stat__label">{s.label}</span>
          </span>
          <span className="stat__value">{counts[s.v]}</span>
          <span className="stat__caption">{s.caption}</span>
        </button>
      ))}
    </section>
  )
}
