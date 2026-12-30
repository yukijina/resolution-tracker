import { useState } from 'react'
import { CheckInDialog } from './components/CheckInDialog'
import { DeleteDialog } from './components/DeleteDialog'
import { Mark, MARK_STYLE } from './components/Mark'
import { ResolutionDialog } from './components/ResolutionDialog'
import { ResolutionRow } from './components/ResolutionRow'
import { ShareDialog } from './components/ShareDialog'
import { cellState, doneMonth, MONTH_INDEXES, monthName, monthShort, STATUS_LABEL, yearScore } from './lib/model'
import { useResolutions, useToday } from './lib/useResolutions'

type Open =
  | { kind: 'add'; title?: string }
  | { kind: 'edit' | 'delete'; id: string }
  | { kind: 'checkin'; id: string; month: number }
  | { kind: 'share' }

const IDEAS = ['Run a 10K', 'Read 12 books', 'Build my first app']

export default function App() {
  const today = useToday()
  const { resolutions, problem, add, edit, remove, setCheckIn } = useResolutions()
  const [year, setYear] = useState(today.year)
  const [open, setOpen] = useState<Open | null>(null)
  const close = () => setOpen(null)

  const list = resolutions.filter((r) => r.year === year)
  const years = resolutions.map((r) => r.year)
  const minYear = Math.min(today.year - 1, ...years)
  const maxYear = Math.max(today.year + 1, ...years)
  const score = yearScore(list)
  const doneCount = list.filter((r) => doneMonth(r) !== null).length
  const due = year === today.year ? list.filter((r) => cellState(r, today.month, today) === 'open') : []
  const selected = open && 'id' in open ? resolutions.find((r) => r.id === open.id) : undefined
  // Waits for this month's check-ins, so only one prompt shows at a time.
  const suggestNextYear =
    due.length === 0 && today.month === 11 && year === today.year && !years.includes(today.year + 1)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
      {problem && (
        <p role="alert" className="mb-6 rounded-lg bg-off-tint px-4 py-3 font-semibold text-off">
          {problem === 'unavailable'
            ? "Your browser isn't letting this page save. Changes will be lost when you close it."
            : "Your saved data couldn't be read, so you're starting fresh. A copy of the old data is kept in this browser."}
        </p>
      )}

      <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h1 className="font-semibold text-muted">Resolution Tracker</h1>
          <div className="mt-1 flex items-center gap-3">
            <p aria-live="polite" className="font-display text-7xl leading-none font-extrabold tracking-tight sm:text-8xl">{year}</p>
            <div className="flex flex-col gap-1">
              <YearButton label={`Go to ${year + 1}`} path="M6 15l6-6 6 6" disabled={year >= maxYear} onClick={() => setYear(year + 1)} />
              <YearButton label={`Go to ${year - 1}`} path="M6 9l6 6 6-6" disabled={year <= minYear} onClick={() => setYear(year - 1)} />
            </div>
          </div>
        </div>
        {list.length > 0 && (
          <div className="w-full sm:w-80">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-semibold">Progress score</p>
              <p className="font-display text-4xl font-extrabold tabular-nums">{score === null ? '–' : `${score}%`}</p>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-track transition-[width] duration-500" style={{ width: `${score ?? 0}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted">
              {score === null
                ? 'Your score starts with your first check-in.'
                : `${doneCount} of ${list.length} done. The rest count by their share of On Track check-ins.`}
            </p>
          </div>
        )}
      </header>

      {suggestNextYear && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-star px-4 py-4 sm:px-6">
          <p className="font-semibold">{today.year + 1} is almost here. Set your resolutions before it starts.</p>
          <button type="button" className="btn btn-primary" onClick={() => setYear(today.year + 1)}>Plan {today.year + 1}</button>
        </div>
      )}

      <main className="mt-8">
        {list.length === 0 ? (
          <section className="rounded-2xl bg-sheet px-4 py-10 sm:px-10 sm:py-14">
            <h2 className="max-w-lg font-display text-3xl font-bold text-balance">What do you want to do in {year}?</h2>
            <p className="mt-3 max-w-lg text-muted">
              Pick a few resolutions and write down why each one matters. Then check in once a month to see how the year is going.
            </p>
            <button type="button" className="btn btn-primary mt-6" onClick={() => setOpen({ kind: 'add' })}>Add a resolution</button>
            <p className="mt-8 text-sm font-semibold">Or start from an idea</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {IDEAS.map((title) => (
                <button key={title} type="button" className="btn btn-quiet" onClick={() => setOpen({ kind: 'add', title })}>{title}</button>
              ))}
            </div>
          </section>
        ) : (
          <>
            {due.length > 0 && (
              <section className="mb-6 rounded-2xl bg-ink px-4 py-5 text-white sm:px-6">
                <h2 className="font-display text-xl font-bold">How is {monthName(today.month)} going?</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {due.map((r) => (
                    <li key={r.id} className="max-w-full">
                      <button type="button" onClick={() => setOpen({ kind: 'checkin', id: r.id, month: today.month })}
                        className="min-h-11 max-w-full rounded-lg bg-white px-4 py-2 text-left font-semibold break-words text-ink transition-colors hover:bg-star focus-visible:outline-star">
                        <span className="sr-only">Check in: </span>{r.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold">Your year</h2>
              <div className="flex gap-2">
                <button type="button" className="btn btn-quiet" onClick={() => setOpen({ kind: 'share' })}>Share</button>
                <button type="button" className="btn btn-primary" onClick={() => setOpen({ kind: 'add' })}>Add resolution</button>
              </div>
            </div>

            <section aria-label={`${year} overview`} className="rounded-2xl bg-sheet">
              <div aria-hidden="true" className="hidden grid-cols-[minmax(0,1fr)_minmax(0,38rem)] gap-x-6 border-b border-line px-6 py-3 text-sm lg:grid">
                <div className="col-start-2 grid grid-cols-12 gap-2 text-center">
                  {MONTH_INDEXES.map((m) => (
                    <span key={m} className={year === today.year && m === today.month ? 'font-bold' : 'text-muted'}>{monthShort(m)}</span>
                  ))}
                </div>
              </div>
              <div className="divide-y divide-line">
                {list.map((r) => (
                  <ResolutionRow key={r.id} resolution={r} today={today}
                    onCheckIn={(month) => setOpen({ kind: 'checkin', id: r.id, month })}
                    onEdit={() => setOpen({ kind: 'edit', id: r.id })}
                    onDelete={() => setOpen({ kind: 'delete', id: r.id })} />
                ))}
              </div>
            </section>

            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {(['on', 'off', 'done'] as const).map((s) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`grid size-6 place-items-center rounded-md ${MARK_STYLE[s]}`}><Mark status={s} className="size-3.5" /></span>
                  {STATUS_LABEL[s]}
                </li>
              ))}
              <li>{year > today.year ? `Check-ins open in January ${year}.` : 'Select a month to check in or change it.'}</li>
            </ul>
          </>
        )}
      </main>

      {open?.kind === 'add' && (
        <ResolutionDialog year={year} initialTitle={open.title} onClose={close} onSave={(title, why) => add(year, title, why)} />
      )}
      {open?.kind === 'edit' && selected && (
        <ResolutionDialog year={year} resolution={selected} onClose={close} onSave={(title, why) => edit(selected.id, title, why)} />
      )}
      {open?.kind === 'delete' && selected && (
        <DeleteDialog resolution={selected} onClose={close} onDelete={() => remove(selected.id)} />
      )}
      {open?.kind === 'checkin' && selected && (
        <CheckInDialog resolution={selected} month={open.month} onClose={close}
          onSave={(checkIn) => setCheckIn(selected.id, open.month, checkIn)} />
      )}
      {open?.kind === 'share' && <ShareDialog year={year} resolutions={list} today={today} onClose={close} />}
    </div>
  )
}

function YearButton({ label, path, disabled, onClick }: { label: string; path: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="grid size-10 place-items-center rounded-lg border border-line bg-sheet transition-colors not-disabled:hover:border-ink disabled:opacity-40">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  )
}
