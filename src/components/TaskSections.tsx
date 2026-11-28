import type { Section } from '../state/selectors'
import type { View } from '../types'
import { TaskItem } from './TaskItem'
import { CheckIcon } from './Icons'

interface Props {
  sections: Section[]
  view: View
  today: string
  query: string
  isPhone: boolean
  editingId: string | null
  celebrate: boolean
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onStartEdit: (id: string) => void
  onSaveEdit: (id: string, title: string, due: string | null) => boolean
  onCancelEdit: () => void
  onMore: (id: string) => void
  onClearCompleted: () => void
  onClearSearch: () => void
}

const EMPTY: Record<View, [string, string]> = {
  all: ['No tasks yet', 'Add your first task above. It stays here even after you refresh.'],
  today: ['Nothing due today', 'Tasks with today’s date show up here.'],
  upcoming: ['Nothing coming up', 'Give a task a future due date to plan ahead.'],
  overdue: ['You’re all caught up', 'No tasks are past their due date.'],
  done: ['No completed tasks yet', 'Tick a task to mark it done.'],
}

export function TaskSections(props: Props) {
  const { sections, view, query, celebrate } = props
  const visible = celebrate ? sections.filter((s) => s.status === 'done') : sections

  return (
    <div className="sections">
      {celebrate && <Celebration />}
      {!celebrate && sections.length === 0 && (
        query.trim() ? (
          <EmptyState title={`No tasks match “${query.trim()}”`} body="Try a different word, or clear the search." action={{ label: 'Clear search', onClick: props.onClearSearch }} />
        ) : (
          <EmptyState title={EMPTY[view][0]} body={view === 'all' && props.isPhone ? 'Tap “Add your first task” below. Tasks stay saved on this phone.' : EMPTY[view][1]} />
        )
      )}
      {visible.map((section) => (
        <section key={section.status} className="section" data-status={section.status} aria-labelledby={`h-${section.status}`}>
          <div className="section__head">
            <h2 className="section__title" id={`h-${section.status}`}>
              <span className="dot" aria-hidden="true" />
              {section.label}
              <span className="count">
                <span className="sr-only">, </span>
                {section.tasks.length}
                <span className="sr-only"> {section.tasks.length === 1 ? 'task' : 'tasks'}</span>
              </span>
            </h2>
            {section.status === 'done' && (
              <button type="button" className="btn btn--link" onClick={props.onClearCompleted}>
                Clear completed
              </button>
            )}
          </div>
          <ul className="list">
            {section.tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                status={section.status}
                today={props.today}
                query={query}
                isPhone={props.isPhone}
                isEditing={props.editingId === task.id}
                onToggle={props.onToggle}
                onRemove={props.onRemove}
                onStartEdit={props.onStartEdit}
                onSaveEdit={props.onSaveEdit}
                onCancelEdit={props.onCancelEdit}
                onMore={props.onMore}
              />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="empty" role="status">
      <span className="empty__badge" aria-hidden="true">
        <CheckIcon size={26} />
      </span>
      <p className="empty__title">{title}</p>
      <p className="empty__body">{body}</p>
      {action && (
        <button type="button" className="btn btn--secondary btn--sm" onClick={action.onClick} style={{ marginTop: 6 }}>
          {action.label}
        </button>
      )}
    </div>
  )
}

const CONFETTI = [
  { left: '18%', top: 26, w: 10, h: 10, c: '#7C3AED', r: 20 },
  { left: '78%', top: 40, w: 8, h: 8, c: '#A21CAF', r: 0, round: true },
  { left: '26%', top: 170, w: 8, h: 8, c: '#4F46E5', r: 0, round: true },
  { left: '72%', top: 150, w: 14, h: 6, c: '#C2410C', r: -25 },
  { left: '50%', top: 16, w: 6, h: 12, c: '#4F46E5', r: 35 },
  { left: '10%', top: 110, w: 6, h: 6, c: '#C4B5FD', r: 0, round: true },
  { left: '88%', top: 100, w: 10, h: 5, c: '#7C3AED', r: 60 },
]

export function Celebration() {
  return (
    <div className="empty celebrate" role="status">
      {CONFETTI.map((p, i) => (
        <span
          key={i}
          className="confetti"
          aria-hidden="true"
          style={{ left: p.left, top: p.top, width: p.w, height: p.h, background: p.c, rotate: `${p.r}deg`, borderRadius: p.round ? '50%' : 3, animationDelay: `${i * 60}ms` }}
        />
      ))}
      <span className="empty__badge" aria-hidden="true">
        <CheckIcon size={28} />
      </span>
      <p className="empty__title">All done. Nice work!</p>
      <p className="empty__body">Every task is ticked off. Add the next one when you’re ready.</p>
    </div>
  )
}
