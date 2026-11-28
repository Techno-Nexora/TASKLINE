import { CalendarIcon, CheckIcon, UndoIcon } from './Icons'

/** Three short hints shown before the first task is added. */
export function FirstRunTips() {
  return (
    <div className="tips">
      <div className="tip" data-status="today">
        <span className="tip__icon" aria-hidden="true">
          <CalendarIcon size={18} />
        </span>
        <span className="tip__title">Add a due date</span>
        <span className="tip__body">Dated tasks sort into Today, Upcoming and Overdue, each with its own colour.</span>
      </div>
      <div className="tip" data-status="upcoming">
        <span className="tip__icon" aria-hidden="true">
          <CheckIcon size={18} />
        </span>
        <span className="tip__title">Tick to finish</span>
        <span className="tip__body">Done tasks move to Completed and fill your progress bar.</span>
      </div>
      <div className="tip" data-status="overdue">
        <span className="tip__icon" aria-hidden="true">
          <UndoIcon size={18} />
        </span>
        <span className="tip__title">Deleted by mistake?</span>
        <span className="tip__body">Press Undo within 6 seconds to bring it back.</span>
      </div>
    </div>
  )
}
