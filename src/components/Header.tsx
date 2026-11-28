import type { ThemePref } from '../types'
import { GearIcon, Logo, SearchIcon } from './Icons'

interface ProgressProps {
  date: string
  title: string
  summary: string
  done: number
  total: number
  percent: number
}

export function Progress({ done, total, percent }: Pick<ProgressProps, 'done' | 'total' | 'percent'>) {
  return (
    <div className="progress">
      <div className="progress__track" role="progressbar" aria-label="Tasks completed" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="progress__text">{total ? `${done} of ${total} done` : 'Nothing done yet'}</span>
    </div>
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
