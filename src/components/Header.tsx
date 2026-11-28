import type { ThemePref } from '../types'
import { GearIcon, KeyboardIcon, Logo, MoonIcon, SearchIcon, SunIcon } from './Icons'

interface ProgressProps {
  date: string
  title: string
  summary: string
  done: number
  total: number
  percent: number
}

function Progress({ done, total, percent }: Pick<ProgressProps, 'done' | 'total' | 'percent'>) {
  return (
    <div className="progress">
      <div className="progress__track" role="progressbar" aria-label="Tasks completed" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="progress__text">{total ? `${done} of ${total} done` : 'Nothing done yet'}</span>
    </div>
  )
}

/** Desktop: the gradient card at the top of the list. */
export function Hero(props: ProgressProps) {
  return (
    <div className="hero">
      <div className="hero__inner">
        <span className="hero__date">{props.date}</span>
        <h1 className="hero__title">{props.title}</h1>
        <span className="hero__summary">{props.summary}</span>
        <Progress {...props} />
      </div>
    </div>
  )
}

/** Desktop: the bar across the top. */
export function AppBar({ saved, theme, onToggleTheme, onShortcuts, onSettings }: { saved: boolean; theme: 'light' | 'dark'; onToggleTheme: () => void; onShortcuts: () => void; onSettings: () => void }) {
  return (
    <header className="appbar">
      <div className="appbar__inner">
        <div className="brand">
          <Logo />
          Taskline
        </div>
        <div className="appbar__actions">
          <span className={`saved-pill${saved ? '' : ' saved-pill--off'}`} role="status">
            {saved ? 'Saved on this device' : 'Not saved'}
          </span>
          <button type="button" className="icon-btn" aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} onClick={onToggleTheme}>
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="icon-btn" aria-label="Keyboard shortcuts" onClick={onShortcuts}>
            <KeyboardIcon />
          </button>
          <button type="button" className="icon-btn" aria-label="Settings" onClick={onSettings}>
            <GearIcon />
          </button>
        </div>
      </div>
    </header>
  )
}

/** Phone: the gradient header with brand, search, settings and progress. */
export function MobileHeader(props: ProgressProps & { saved: boolean; onSearch: () => void; onSettings: () => void }) {
  return (
    <header className="m-header">
      <div className="m-header__bar">
        <div className="m-brand">
          <Logo size={26} onGradient />
          Taskline
        </div>
        <div className="m-header__actions">
          <span className={`m-saved${props.saved ? '' : ' m-saved--off'}`} role="status">
            {props.saved ? 'Saved' : 'Not saved'}
          </span>
          <button type="button" className="icon-btn" aria-label="Search tasks" onClick={props.onSearch}>
            <SearchIcon />
          </button>
          <button type="button" className="icon-btn" aria-label="Settings" onClick={props.onSettings}>
            <GearIcon />
          </button>
        </div>
      </div>
      <div className="m-header__info">
        <span className="hero__date">{props.date}</span>
        <h1 className="hero__title">{props.title}</h1>
        <span className="hero__summary">{props.summary}</span>
        <Progress {...props} />
      </div>
    </header>
  )
}

export type { ThemePref }
