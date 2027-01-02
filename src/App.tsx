import { useEffect, useState } from 'react'
import { Celebration } from './components/Celebration'
import { CheckInDialog } from './components/CheckInDialog'
import { DeleteDialog } from './components/DeleteDialog'
import { BottleArt, LighthouseArt } from './components/FooterArt'
import { HarborArt } from './components/HarborArt'
import { HeroImage } from './components/HeroImage'
import { Icon } from './components/Icon'
import { Mark, MARK_STYLE } from './components/Mark'
import { MonthChart } from './components/MonthChart'
import { PaperBoat } from './components/PaperBoat'
import { ResolutionDialog } from './components/ResolutionDialog'
import { ResolutionRow } from './components/ResolutionRow'
import { ShareDialog } from './components/ShareDialog'
import { WeatherScene } from './components/WeatherScene'
import { YourProgress } from './components/YourProgress'
import { cellState, cheerText, doneMonth, encouragement, type Resolution, STATUS_LABEL, type Today, yearPages, yearScore } from './lib/model'
import { SAMPLE_FULL_YEAR, SAMPLE_TODAY } from './lib/sample'
import { hasSavedData, save } from './lib/storage'
import { useResolutions, useToday } from './lib/useResolutions'

type Open =
  | { kind: 'add'; title?: string }
  | { kind: 'edit' | 'delete'; id: string }
  | { kind: 'checkin'; id: string; month: number; wasDone: boolean }
  | { kind: 'share' }

const IDEAS = [
  { title: 'Run a 10K', style: 'bg-blush' },
  { title: 'Read 12 books', style: 'bg-sky' },
  { title: 'Build my first app', style: 'bg-lemon' },
]

const wantsSample = () => new URLSearchParams(location.search).has('sample')

/** Chooses between the visitor's own resolutions and the sample data, which is what a first visit shows. */
export default function App() {
  const today = useToday()
  const [sample, setSample] = useState(() => wantsSample() || !hasSavedData())

  const startOwn = () => {
    // Remembers the choice, so the next visit opens on their own page. Never replaces existing data.
    if (!hasSavedData()) save([])
    if (wantsSample()) history.replaceState(null, '', location.pathname)
    setSample(false)
    scrollTo(0, 0)
  }
  const showSample = () => {
    setSample(true)
    scrollTo(0, 0)
  }

  // The key gives each one its own state, so nothing carries over from the sample.
  return sample
    ? <Tracker key="sample" sample today={SAMPLE_TODAY} onSwitch={startOwn} />
    : <Tracker key="own" sample={false} today={today} onSwitch={showSample} />
}

interface TrackerProps {
  sample: boolean
  today: Today
  /** Goes from the sample data to the visitor's own page, or back. */
  onSwitch: () => void
}

function Tracker({ sample, today, onSwitch }: TrackerProps) {
  const { resolutions, problem, add, edit, remove, addCheckIn, editCheckIn, removeCheckIn } = useResolutions(sample)
  const [chosenYear, setYear] = useState(sample ? SAMPLE_FULL_YEAR : today.year)
  const [open, setOpen] = useState<Open | null>(null)
  const close = () => setOpen(null)
  const openCheckIn = (r: Resolution, month: number) =>
    setOpen({ kind: 'checkin', id: r.id, month, wasDone: doneMonth(r) !== null })

  // The resolution that was just completed. Cleared once the confetti has landed.
  const [celebrating, setCelebrating] = useState<string | null>(null)
  useEffect(() => {
    if (celebrating === null) return
    const timer = setTimeout(() => setCelebrating(null), 4000)
    return () => clearTimeout(timer)
  }, [celebrating])

  const pages = yearPages(resolutions, today)
  // A past year loses its page when its last resolution is deleted.
  const year = pages.includes(chosenYear) ? chosenYear : today.year
  const previousYear = pages[pages.indexOf(year) - 1]
  const nextYear = pages[pages.indexOf(year) + 1]
  const otherSampleYear = year === SAMPLE_FULL_YEAR ? SAMPLE_TODAY.year : SAMPLE_FULL_YEAR
  const list = resolutions.filter((r) => r.year === year)
  const years = resolutions.map((r) => r.year)
  const score = yearScore(list)
  const doneCount = list.filter((r) => doneMonth(r) !== null).length
  const allDone = list.length > 0 && doneCount === list.length
  const cheer = cheerText(year, list, today)
  const celebrated = list.find((r) => r.id === celebrating)
  const due = year === today.year ? list.filter((r) => cellState(r, today.month, today) === 'open') : []
  const word = year === today.year && list.length > 0 ? encouragement(list, today) : null
  const selected = open && 'id' in open ? resolutions.find((r) => r.id === open.id) : undefined
  // Waits for this month's check-ins, so only one prompt shows at a time.
  const suggestNextYear =
    due.length === 0 && today.month === 11 && year === today.year && !years.includes(today.year + 1)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-6 sm:pt-6">
      {problem && (
        <p role="alert" className="mb-6 rounded-2xl bg-danger-tint px-4 py-3 font-semibold text-danger">
          {problem === 'unavailable'
            ? "Your browser isn't letting this page save. Changes will be lost when you close it."
            : "Your saved data couldn't be read, so you're starting fresh. A copy of the old data is kept in this browser."}
        </p>
      )}

      {sample && (
        <aside aria-label="Sample data" className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-3xl bg-lemon px-5 py-3 sm:mb-6 sm:px-6">
          <p className="min-w-0 flex-1 basis-72 text-pretty">
            <span className="font-bold">You’re exploring sample data.</span> Try anything you like, nothing here is saved.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-quiet" onClick={() => setYear(otherSampleYear)}>See {otherSampleYear}</button>
            <button type="button" className="btn btn-primary" onClick={onSwitch}>{hasSavedData() ? 'Back to my page' : 'Start my own'}</button>
          </div>
        </aside>
      )}

      <header className="relative isolate overflow-hidden rounded-3xl bg-[#4c9cee] px-5 pt-6 pb-68 sm:min-h-[max(26rem,46vw)] sm:px-10 sm:pb-14 lg:aspect-[2.1] lg:min-h-0 lg:py-9">
        <HeroImage />
        <h1 className="font-display text-3xl font-bold">Set Sail</h1>
        <p className="mt-1 max-w-xs text-pretty lg:max-w-md">Chart your resolutions, check in each month, and enjoy the voyage.</p>
        <div className="mt-4 flex items-center gap-4">
          <p aria-live="polite" className="font-display text-7xl leading-none font-extrabold tracking-tight lg:text-9xl">{year}</p>
          <div className="flex flex-col gap-1.5">
            <button type="button" className="icon-btn" aria-label={nextYear ? `Go to ${nextYear}` : 'No later years'} disabled={!nextYear} onClick={() => nextYear && setYear(nextYear)}><Icon name="up" /></button>
            <button type="button" className="icon-btn" aria-label={previousYear ? `Go to ${previousYear}` : 'No earlier years'} disabled={!previousYear} onClick={() => previousYear && setYear(previousYear)}><Icon name="down" /></button>
          </div>
        </div>
        <p className="mt-3 max-w-xs text-pretty">
          {list.length === 0
            ? 'One check-in a month keeps your resolutions going past January.'
            : score === null
              ? 'Your score starts with your first check-in.'
              : `${doneCount} of ${list.length} completed. The rest count by their share of On Track check-ins.`}
        </p>
        {score !== null && (
          <p className="mt-4 flex w-fit items-baseline gap-1.5 rounded-full bg-white px-5 py-2">
            <span className="font-display text-3xl leading-none font-extrabold tabular-nums">{score}%</span>
            <span className="text-sm font-semibold"><span className="sr-only">progress </span>score</span>
          </p>
        )}
      </header>

      {suggestNextYear && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-lemon px-5 py-4 sm:px-6">
          <p className="font-semibold">{today.year + 1} is almost here. Set your resolutions before it starts.</p>
          <button type="button" className="btn btn-primary" onClick={() => setYear(today.year + 1)}>Plan {today.year + 1}</button>
        </div>
      )}

      <main className="mt-6">
        {list.length === 0 ? (
          <section className="flex items-center justify-between gap-8 rounded-3xl border border-line bg-sheet px-5 py-8 sm:px-10 sm:py-12">
            <div className="min-w-0">
              <h2 className="max-w-lg font-display text-3xl font-bold text-balance">What do you want to do in {year}?</h2>
              <ol className="mt-3 max-w-lg list-decimal space-y-1.5 pl-5 text-muted marker:font-semibold">
                <li>Add a few resolutions and write down why each one matters.</li>
                <li>Check in at least once a month. Each month opens on its first day, and later months stay locked until then. Missed one? You can fill it in later.</li>
                <li>Choose On Track, Off Track, or Completed, and add a note if you like.</li>
              </ol>
              <button type="button" className="btn btn-primary mt-6" onClick={() => setOpen({ kind: 'add' })}>Add a resolution</button>
              <p className="mt-8 text-sm font-semibold">Or start from an idea</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {IDEAS.map(({ title, style }) => (
                  <button key={title} type="button" className={`btn ${style} hover:-translate-y-0.5`} onClick={() => setOpen({ kind: 'add', title })}>{title}</button>
                ))}
              </div>
              {!sample && (
                <button type="button" className="btn btn-quiet mt-8" onClick={onSwitch}>See sample data</button>
              )}
            </div>
            <PaperBoat className="hidden w-56 shrink-0 md:block lg:mr-6 lg:w-80" />
          </section>
        ) : (
          <>
            {word && (
              <section aria-label="This month" className="flex items-center justify-between gap-4 rounded-3xl bg-primary px-5 py-5 text-white sm:gap-6 sm:px-6">
                <div className="min-w-0">
                  <div aria-live="polite">
                    <h2 className="font-display text-xl font-bold">{word.title}</h2>
                    <p className="mt-1 max-w-prose text-pretty">{word.text}</p>
                  </div>
                  {due.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {due.map((r) => (
                        <li key={r.id} className="max-w-full">
                          <button type="button" onClick={() => openCheckIn(r, today.month)}
                            className="min-h-11 max-w-full rounded-3xl bg-white px-5 py-2 text-left font-semibold break-words text-ink transition-colors hover:bg-lemon focus-visible:outline-sun">
                            <span className="sr-only">Check in: </span>{r.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                {word.mood && <div className="shrink-0"><WeatherScene status={word.mood} /></div>}
              </section>
            )}

            <div className={`grid gap-4 sm:gap-6 lg:grid-cols-12 ${word ? 'mt-6' : ''}`}>
              <div className={`min-w-0 ${score === null ? 'lg:col-span-12' : 'lg:col-span-5'}`}><YourProgress list={list} /></div>
              {score !== null && <div className="min-w-0 lg:col-span-7"><MonthChart list={list} today={today} /></div>}
            </div>

            <div className="card mt-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-bold">Your year</h2>
                  {cheer && !allDone && <p className="font-semibold text-primary">{cheer}</p>}
                  <p className="text-muted">{year > today.year ? `Check-ins open in January ${year}.` : 'Select a month to add or change check-ins.'}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-quiet" onClick={() => setOpen({ kind: 'share' })}><Icon name="share" />Share</button>
                  <button type="button" className="btn btn-primary" onClick={() => setOpen({ kind: 'add' })}><Icon name="plus" />Add resolution</button>
                </div>
              </div>

              {allDone && (
                <div className="relative mb-4 flex flex-col items-center gap-4 rounded-3xl bg-sky p-5 text-center sm:flex-row sm:gap-6 sm:px-6 sm:text-left">
                  {celebrated && <Celebration />}
                  <HarborArt className={`w-52 shrink-0 ${celebrated ? 'animate-arrive' : ''}`} />
                  <div>
                    <h3 className="font-display text-2xl font-bold">All ashore!</h3>
                    <p className="mt-1 max-w-prose text-pretty">{cheer} Take a moment to enjoy how far you’ve come.</p>
                  </div>
                </div>
              )}

              <ul aria-label="Status key" className="mb-4 flex flex-wrap gap-2 text-sm font-semibold">
                {(['done', 'on', 'off'] as const).map((s) => (
                  <li key={s} className={`flex items-center gap-1.5 rounded-full px-3 py-1 ${MARK_STYLE[s]}`}>
                    <Mark status={s} className="size-3.5" />{STATUS_LABEL[s]}
                  </li>
                ))}
              </ul>

              <section aria-label={`${year} overview`} className="space-y-4">
                {list.map((r) => (
                  <ResolutionRow key={r.id} resolution={r} today={today}
                    celebrating={r.id === celebrating && !allDone}
                    onCheckIn={(month) => openCheckIn(r, month)}
                    onEdit={() => setOpen({ kind: 'edit', id: r.id })}
                    onDelete={() => setOpen({ kind: 'delete', id: r.id })} />
                ))}
              </section>
            </div>
          </>
        )}
      </main>

      <p role="status" className="sr-only">
        {celebrated && `You made it! ${celebrated.title} is completed.${allDone ? ` ${cheer}` : ''}`}
      </p>

      <footer className="mt-16 flex flex-col items-center justify-center gap-4 text-center text-sm text-muted sm:flex-row sm:gap-6">
        <BottleArt className="size-20 shrink-0" />
        <p className="max-w-2xl text-balance">
          Your resolutions are saved right here in this browser using localStorage, not in a cloud database. If you open
          this site in a different browser or on another device, you won’t see them there.
        </p>
        <LighthouseArt className="size-20 shrink-0" />
      </footer>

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
        <CheckInDialog resolution={selected} month={open.month}
          onClose={() => {
            close()
            if (!open.wasDone && doneMonth(selected) !== null) setCelebrating(selected.id)
          }}
          onAdd={(status, note) => addCheckIn(selected.id, open.month, status, note)}
          onEdit={(checkIn) => editCheckIn(selected.id, open.month, checkIn)}
          onDelete={(checkInId) => removeCheckIn(selected.id, open.month, checkInId)} />
      )}
      {open?.kind === 'share' && <ShareDialog year={year} resolutions={list} today={today} onClose={close} />}
    </div>
  )
}
