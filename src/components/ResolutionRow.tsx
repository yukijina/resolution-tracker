import {
  cellState, doneMonth, isFuture, monthCheckIns, monthName, monthShort, progressText,
  type Resolution, STATUS_LABEL, type Today, visibleMonths,
} from '../lib/model'
import { Celebration } from './Celebration'
import { Icon } from './Icon'
import { Mark, MARK_STYLE } from './Mark'
import { WeatherScene } from './WeatherScene'

interface Props {
  resolution: Resolution
  today: Today
  /** True for a moment after it is marked Completed. */
  celebrating: boolean
  onCheckIn: (month: number) => void
  onEdit: () => void
  onDelete: () => void
}

function MonthCell({ resolution: r, month, today, onCheckIn }: Pick<Props, 'resolution' | 'today' | 'onCheckIn'> & { month: number }) {
  const state = cellState(r, month, today)
  if (state === 'carried') return null
  const entries = monthCheckIns(r, month)
  const notes = entries.map((c) => c.note).filter(Boolean)
  const isNow = r.year === today.year && month === today.month
  const hasStatus = state === 'on' || state === 'off' || state === 'done'
  const description = hasStatus
    ? STATUS_LABEL[state]
      + (entries.length > 1 ? `, ${entries.length} check-ins` : '')
      + (notes.length > 1 ? `, ${notes.length} notes` : notes.length === 1 ? ', has a note' : '')
    : { future: 'not open yet', open: 'no check-in' }[state]
  const style = hasStatus
    ? `${MARK_STYLE[state]} not-disabled:hover:-translate-y-0.5`
    : {
        future: 'border border-line bg-white/50 text-muted',
        open: 'border border-muted/40 bg-white hover:border-primary hover:text-primary',
      }[state]
  return (
    <li>
      <button type="button" disabled={!hasStatus && isFuture(r.year, month, today)} onClick={() => onCheckIn(month)}
        aria-label={`${r.title}, ${monthName(month)}: ${description}`} title={notes.join('\n') || undefined}
        className={`relative flex h-16 w-full flex-col items-center justify-center gap-1 rounded-2xl transition ${style} ${isNow ? 'outline-2 outline-offset-2 outline-ink focus-visible:outline-primary' : ''}`}>
        <span className={`text-xs ${isNow ? 'font-extrabold' : 'font-semibold'}`}>{monthShort(month)}</span>
        <span className="grid size-5 place-items-center">
          {hasStatus && <Mark status={state} />}
          {state === 'open' && <Icon name="plus" className="size-4" />}
          {state === 'future' && <span className="size-1.5 rounded-full bg-muted/40" />}
        </span>
        {entries.length > 1 && (
          <span className="absolute right-1.5 bottom-1.5 text-[0.6875rem] leading-none font-bold tabular-nums">×{entries.length}</span>
        )}
        {notes.length > 0 && <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-current" />}
      </button>
    </li>
  )
}

export function ResolutionRow(props: Props) {
  const { resolution: r, today, celebrating, onCheckIn, onEdit, onDelete } = props
  const done = doneMonth(r) !== null
  const months = visibleMonths(r)
  const notes = months.flatMap((month) =>
    monthCheckIns(r, month).filter((c) => c.note).map((c) => ({ id: c.id, month, note: c.note })))
  return (
    <article className={`relative rounded-3xl border bg-mist p-4 sm:p-6 ${done ? 'border-gold' : 'border-line'}`}>
      {celebrating && <Celebration />}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-2xl leading-tight font-bold break-words">{r.title}</h3>
          {r.why && <p className="mt-1 max-w-prose break-words text-muted">{r.why}</p>}
          {!done && <p className="mt-2 text-sm font-semibold">{progressText(r)}</p>}
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={onEdit} aria-label={`Edit ${r.title}`} title="Edit" className="icon-btn"><Icon name="edit" /></button>
          <button type="button" onClick={onDelete} aria-label={`Delete ${r.title}`} title="Delete" className="icon-btn"><Icon name="trash" /></button>
        </div>
      </div>
      {done && (
        <div className="mt-4 flex items-center gap-4 rounded-2xl bg-lemon p-3 sm:px-4">
          <div className={`shrink-0 ${celebrating ? 'animate-arrive' : ''}`}><WeatherScene status="done" /></div>
          <div className="min-w-0">
            <p className="font-display text-xl font-bold">You made it!</p>
            <p className="text-sm font-semibold">{progressText(r)}</p>
          </div>
        </div>
      )}
      <ol className="mt-4 grid grid-cols-6 gap-2 lg:grid-cols-12">
        {months.map((m) => <MonthCell key={m} resolution={r} today={today} onCheckIn={onCheckIn} month={m} />)}
      </ol>
      {notes.length > 0 && (
        <details className="mt-2 text-sm">
          <summary className="w-fit cursor-pointer py-2 font-semibold">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'}
          </summary>
          <dl className="space-y-2 pb-1">
            {notes.map(({ id, month, note }) => (
              <div key={id} className="flex gap-3">
                <dt className="w-8 shrink-0 font-semibold">{monthShort(month)}</dt>
                <dd className="min-w-0 break-words whitespace-pre-wrap text-muted">{note}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </article>
  )
}
