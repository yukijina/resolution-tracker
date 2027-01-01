export type Status = 'on' | 'off' | 'done'

export interface CheckIn {
  id: string
  status: Status
  note: string
}

export interface Resolution {
  id: string
  year: number
  title: string
  why: string
  /** Keyed by month index, 0 (January) to 11 (December). Each month is oldest first. */
  checkIns: Partial<Record<number, CheckIn[]>>
}

export interface Today {
  year: number
  month: number
}

/** Uppercases the first character and leaves the rest as typed. */
export const capitalizeFirst = (text: string) => text.replace(/^./u, (c) => c.toUpperCase())

export const STATUS_LABEL: Record<Status, string> = {
  on: 'On Track',
  off: 'Off Track',
  done: 'Completed',
}

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const

export const MONTH_INDEXES = MONTHS.map((_, i) => i)
export const monthName = (m: number) => MONTHS[m] ?? ''
export const monthShort = (m: number) => monthName(m).slice(0, 3)

/** 'carried' is a month after the resolution was done. It is not displayed. */
export type CellState = Status | 'future' | 'open' | 'carried'

export function isFuture(year: number, month: number, today: Today) {
  return year > today.year || (year === today.year && month > today.month)
}

/** Years that have a page, oldest first: this year, next year, and any other year with a resolution. */
export function yearPages(list: Resolution[], today: Today): number[] {
  return [...new Set([today.year, today.year + 1, ...list.map((r) => r.year)])].sort((a, b) => a - b)
}

export const monthCheckIns = (r: Resolution, month: number): CheckIn[] => r.checkIns[month] ?? []

/** The first month marked Completed, or null. */
export function doneMonth(r: Resolution): number | null {
  return MONTH_INDEXES.find((m) => monthCheckIns(r, m).some((c) => c.status === 'done')) ?? null
}

/** Every month, or only those up to the one marked Completed. Later check-ins stay stored but hidden. */
export function visibleMonths(r: Resolution): number[] {
  const done = doneMonth(r)
  return done === null ? MONTH_INDEXES : MONTH_INDEXES.slice(0, done + 1)
}

export const visibleCheckIns = (r: Resolution): CheckIn[] => visibleMonths(r).flatMap((m) => monthCheckIns(r, m))

/** A month with several check-ins shows Completed if any of them is, otherwise the latest one. */
export function cellState(r: Resolution, month: number, today: Today): CellState {
  const done = doneMonth(r)
  if (done !== null && month > done) return 'carried'
  const entries = monthCheckIns(r, month)
  if (entries.some((c) => c.status === 'done')) return 'done'
  const latest = entries.at(-1)
  if (latest) return latest.status
  return isFuture(r.year, month, today) ? 'future' : 'open'
}

export function counts(r: Resolution) {
  const entries = visibleCheckIns(r)
  return {
    total: entries.length,
    onTrack: entries.filter((c) => c.status !== 'off').length,
  }
}

/** How many check-ins of each status the list has. */
export function statusCounts(list: Resolution[]): Record<Status, number> {
  const totals = { on: 0, off: 0, done: 0 }
  for (const r of list) {
    for (const c of visibleCheckIns(r)) totals[c.status]++
  }
  return totals
}

/** One month across the list. Months after a resolution was done count as good, up to today. */
export function monthTally(list: Resolution[], month: number, today: Today) {
  const states = list
    .map((r) => cellState(r, month, today))
    .filter((s, i) => s !== 'future' && s !== 'open' && !(s === 'carried' && isFuture(list[i]!.year, month, today)))
  return { total: states.length, good: states.filter((s) => s !== 'off').length }
}

/** 100 once done, otherwise the share of check-ins that were On Track. Null before any check-in. */
export function resolutionScore(r: Resolution): number | null {
  if (doneMonth(r) !== null) return 100
  const { total, onTrack } = counts(r)
  return total === 0 ? null : (onTrack / total) * 100
}

/** Average of the resolutions that have a score, rounded. */
export function yearScore(list: Resolution[]): number | null {
  const scores = list.map(resolutionScore).filter((s) => s !== null)
  if (scores.length === 0) return null
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
}

export function progressText(r: Resolution): string {
  const done = doneMonth(r)
  if (done !== null) return `Completed in ${monthName(done)}`
  const { total, onTrack } = counts(r)
  if (total === 0) return 'No check-ins yet'
  return `${onTrack} of ${total} check-ins on track`
}

/** A line of encouragement once something is completed, or null before that. */
export function cheerText(year: number, list: Resolution[], today: Today): string | null {
  const done = list.filter((r) => doneMonth(r) !== null).length
  const left = list.length - done
  if (done === 0) return null
  if (left === 0) return `Every ${year} resolution is complete.`
  if (year < today.year) return `You completed ${done} of ${list.length} in ${year}. Well sailed!`
  return left === 1 ? `${done} down, just 1 to go. Land ahoy!` : `${done} down, ${left} to go. Keep sailing!`
}

export function summaryText(year: number, list: Resolution[]): string {
  const score = yearScore(list)
  const lines = list.map((r) => `${doneMonth(r) !== null ? '★' : '•'} ${r.title}: ${progressText(r)}`)
  return [`My ${year} resolutions${score === null ? '' : `: ${score}%`}`, ...lines].join('\n')
}
