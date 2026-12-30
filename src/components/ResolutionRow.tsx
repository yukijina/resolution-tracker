import {
  cellState, isFuture, MONTH_INDEXES, monthName, monthShort, progressText,
  type Resolution, STATUS_LABEL, type Today,
} from '../lib/model'
import { Mark, MARK_STYLE } from './Mark'

interface Props {
  resolution: Resolution
  today: Today
  onCheckIn: (month: number) => void
  onEdit: () => void
  onDelete: () => void
}

function MonthCell({ resolution: r, month, today, onCheckIn }: Omit<Props, 'onEdit' | 'onDelete'> & { month: number }) {
  const state = cellState(r, month, today)
  const note = r.checkIns[month]?.note
  const isNow = r.year === today.year && month === today.month
  const hasStatus = state === 'on' || state === 'off' || state === 'done'
  const description = hasStatus
    ? STATUS_LABEL[state] + (note ? ', has a note' : '')
    : { future: 'not open yet', open: 'no check-in', carried: 'already done' }[state]
  const style = hasStatus
    ? `${MARK_STYLE[state]} hover:brightness-95`
    : {
        future: 'bg-desk/60',
        open: 'border-2 border-dashed border-muted/50 hover:border-ink hover:bg-desk',
        carried: 'bg-star-tint text-[#8a6200]',
      }[state]
  return (
    <li className="text-center">
      <span aria-hidden="true" className={`mb-1 block text-xs lg:hidden ${isNow ? 'font-bold' : 'text-muted'}`}>
        {monthShort(month)}
      </span>
      <button type="button" disabled={!hasStatus && isFuture(r.year, month, today)} onClick={() => onCheckIn(month)}
        aria-label={`${r.title}, ${monthName(month)}: ${description}`} title={note || undefined}
        className={`relative grid h-11 w-full place-items-center rounded-lg transition ${style} ${isNow ? 'outline-2 outline-offset-2 outline-ink focus-visible:outline-track' : ''}`}>
        {hasStatus && <Mark status={state} />}
        {state === 'carried' && <Mark status="done" className="size-3" />}
        {note && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-current" />}
      </button>
    </li>
  )
}

export function ResolutionRow(props: Props) {
  const { resolution: r, onEdit, onDelete } = props
  const notes = MONTH_INDEXES.filter((m) => r.checkIns[m]?.note)
  return (
    <article className="grid gap-x-6 gap-y-4 px-4 py-5 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,38rem)]">
      <div className="min-w-0">
        <h3 className="font-display text-xl leading-tight font-bold break-words">{r.title}</h3>
        {r.why && <p className="mt-1 break-words text-muted">{r.why}</p>}
        <p className="mt-2 text-sm font-semibold">{progressText(r)}</p>
      </div>
      <div className="min-w-0">
        <ol className="grid grid-cols-6 gap-2 sm:grid-cols-12">
          {MONTH_INDEXES.map((m) => <MonthCell key={m} {...props} month={m} />)}
        </ol>
        <div className="mt-2 flex items-start justify-between gap-4 text-sm">
          {notes.length > 0 ? (
            <details className="min-w-0 flex-1">
              <summary className="w-fit cursor-pointer py-2 font-semibold">
                {notes.length} {notes.length === 1 ? 'note' : 'notes'}
              </summary>
              <dl className="space-y-2 pb-1">
                {notes.map((m) => (
                  <div key={m} className="flex gap-3">
                    <dt className="w-8 shrink-0 font-semibold">{monthShort(m)}</dt>
                    <dd className="min-w-0 break-words whitespace-pre-wrap text-muted">{r.checkIns[m]?.note}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ) : <span />}
          <div className="-mr-2 flex shrink-0">
            <button type="button" onClick={onEdit} aria-label={`Edit ${r.title}`}
              className="px-2 py-2 text-muted underline-offset-4 hover:text-ink hover:underline">Edit</button>
            <button type="button" onClick={onDelete} aria-label={`Delete ${r.title}`}
              className="px-2 py-2 text-muted underline-offset-4 hover:text-off hover:underline">Delete</button>
          </div>
        </div>
      </div>
    </article>
  )
}
