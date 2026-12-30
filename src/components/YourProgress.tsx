import { doneMonth, progressText, type Resolution, resolutionScore, STATUS_LABEL, type Status, statusCounts, yearScore } from '../lib/model'
import { Mark, MARK_STYLE } from './Mark'

const ORDER: Status[] = ['done', 'on', 'off']
const SOLID: Record<Status, string> = { done: 'bg-teal', on: 'bg-cerulean', off: 'bg-coral' }

/** The year so far: every check-in as one bar, then where each resolution stands. */
export function YourProgress({ list }: { list: Resolution[] }) {
  const totals = statusCounts(list)
  const total = totals.done + totals.on + totals.off
  const score = yearScore(list)
  return (
    <section aria-labelledby="your-progress" className="card h-full">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="your-progress" className="font-display text-xl font-bold">Your Progress</h2>
          <p className="text-sm text-muted">
            {total === 0
              ? 'Your first check-in will show up here'
              : `${totals.done + totals.on} of ${total} check-ins On Track or Completed`}
          </p>
        </div>
        {score !== null && (
          <p className="shrink-0 rounded-full bg-mint px-4 py-1 text-sm font-bold tabular-nums">{score}% score</p>
        )}
      </div>

      <div aria-hidden="true" className="mt-4 flex h-4 gap-0.5 overflow-hidden rounded-full border border-line bg-cream p-0.5">
        {ORDER.filter((s) => totals[s] > 0).map((s) => (
          <div key={s} className={`min-w-2 rounded-full transition-[flex-grow] duration-500 ${SOLID[s]}`} style={{ flex: `${totals[s]} 1 0` }} />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        {ORDER.map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={`size-2.5 rounded-full ${SOLID[s]}`} />
            <span><span className="font-bold text-ink tabular-nums">{totals[s]}</span> {STATUS_LABEL[s]}</span>
          </li>
        ))}
      </ul>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {list.map((r) => {
          const done = doneMonth(r) !== null
          return (
            <li key={r.id} className="flex items-center gap-3 py-2.5 last:pb-0">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full ${done ? MARK_STYLE.done : 'border border-line bg-cream'}`}>
                {done
                  ? <Mark status="done" className="size-3.5" />
                  : resolutionScore(r) !== null && <span className="size-2 rounded-full bg-cerulean" />}
              </span>
              <span className="min-w-0 flex-1 truncate font-semibold" title={r.title}>{r.title}</span>
              <span className="shrink-0 text-sm text-muted tabular-nums">{progressText(r).replace(' check-ins on track', ' on track')}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
