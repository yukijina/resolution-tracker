import { MONTH_INDEXES, monthName, monthShort, monthTally, type Resolution, type Today } from '../lib/model'

export function MonthChart({ list, today }: { list: Resolution[]; today: Today }) {
  return (
    <section className="card flex h-full flex-col">
      <div>
        <h2 className="font-display text-xl font-bold">Month by month</h2>
        <p className="text-sm text-muted">Share of your resolutions that were on track or completed</p>
      </div>
      <div className="mt-4 flex flex-1 gap-2">
        <div aria-hidden="true" className="mb-6 flex flex-col justify-between text-right text-xs leading-none text-muted tabular-nums">
          <span>100%</span><span>50%</span><span>0%</span>
        </div>
        <ol className="grid flex-1 grid-cols-12 gap-1">
          {MONTH_INDEXES.map((m) => <Bar key={m} list={list} month={m} today={today} />)}
        </ol>
      </div>
    </section>
  )
}

function Bar({ list, month, today }: { list: Resolution[]; month: number; today: Today }) {
  const { good, total } = monthTally(list, month, today)
  const percent = total ? Math.round((good / total) * 100) : 0
  const label = total ? `${percent}%, ${good} of ${total}` : 'No check-ins'
  const tip = month < 3 ? 'left-0' : month > 8 ? 'right-0' : 'left-1/2 -translate-x-1/2'
  return (
    <li tabIndex={0} aria-label={`${monthName(month)}: ${label}`} className="group relative flex flex-col rounded-lg text-center">
      <div className="relative mx-auto min-h-32 w-full max-w-6 flex-1 rounded-lg bg-mist">
        {total > 0 && (
          <div className="absolute inset-x-0 bottom-0 rounded-t-[4px] rounded-b-lg bg-ocean transition-[height] duration-500 group-hover:bg-primary"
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
