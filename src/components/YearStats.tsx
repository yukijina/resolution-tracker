import { MONTH_INDEXES, monthName, monthShort, monthTally, type Resolution, STATUS_LABEL, statusCounts, type Today } from '../lib/model'
import { Mark, MARK_STYLE } from './Mark'

export function YearStats({ list, today }: { list: Resolution[]; today: Today }) {
  const totals = statusCounts(list)
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-12">
      <section aria-label="Check-ins by status" className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-5">
        {(['on', 'off', 'done'] as const).map((s) => (
          <div key={s} className={`flex flex-col justify-between gap-5 rounded-3xl p-4 sm:p-5 ${MARK_STYLE[s]}`}>
            <span className="grid size-10 place-items-center rounded-full bg-white/50"><Mark status={s} /></span>
            <p>
              <span className="block font-display text-5xl leading-none font-extrabold tabular-nums">{totals[s]}</span>
              <span className="mt-1 block text-sm font-semibold">{STATUS_LABEL[s]}</span>
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-line bg-sheet p-4 sm:p-6 lg:col-span-7">
        <h2 className="font-display text-xl font-bold">Month by month</h2>
        <p className="text-sm text-muted">Share of your resolutions that were on track or done</p>
        <div className="mt-4 flex gap-2">
          <div aria-hidden="true" className="flex h-32 flex-col justify-between text-right text-xs leading-none text-muted tabular-nums">
            <span>100%</span><span>50%</span><span>0%</span>
          </div>
          <ol className="grid flex-1 grid-cols-12 gap-1">
            {MONTH_INDEXES.map((m) => <Bar key={m} list={list} month={m} today={today} />)}
          </ol>
        </div>
      </section>
    </div>
  )
}

function Bar({ list, month, today }: { list: Resolution[]; month: number; today: Today }) {
  const { good, total } = monthTally(list, month, today)
  const percent = total ? Math.round((good / total) * 100) : 0
  const label = total ? `${percent}%, ${good} of ${total}` : 'No check-ins'
  const tip = month < 3 ? 'left-0' : month > 8 ? 'right-0' : 'left-1/2 -translate-x-1/2'
  return (
    <li tabIndex={0} aria-label={`${monthName(month)}: ${label}`} className="group relative rounded-lg text-center">
      <div className="mx-auto flex h-32 w-full max-w-6 items-end rounded-lg bg-tint-sky">
        {total > 0 && (
          <div className="w-full rounded-t-[4px] rounded-b-lg bg-cerulean transition-[height] duration-500 group-hover:bg-ink"
            style={{ height: `max(4px, ${percent}%)` }} />
        )}
      </div>
      <span aria-hidden="true" className="mt-2 block text-xs text-muted">
        <span className="sm:hidden">{monthShort(month)[0]}</span><span className="hidden sm:inline">{monthShort(month)}</span>
      </span>
      <span aria-hidden="true" className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg bg-ink px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-white group-hover:block group-focus-visible:block ${tip}`}>
        {monthShort(month)}: {label}
      </span>
    </li>
  )
}
