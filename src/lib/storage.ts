import { capitalizeFirst, type CheckIn, type Resolution, type Status } from './model'

/** The v1 in the key is only a name. The version of the data is stored inside it. */
export const STORAGE_KEY = 'resolution-tracker:v1'
export const BACKUP_KEY = 'resolution-tracker:unreadable-backup'

const STATUSES: Status[] = ['on', 'off', 'done']
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function parseCheckIn(entry: unknown, fallbackId: string): CheckIn {
  if (!isObject(entry) || !STATUSES.includes(entry.status as Status)) throw new Error('Invalid check-in')
  return {
    id: typeof entry.id === 'string' ? entry.id : fallbackId,
    status: entry.status as Status,
    note: typeof entry.note === 'string' ? entry.note : '',
  }
}

/** Version 1 held a single check-in per month. Version 2 holds a list. */
function parseCheckIns(value: unknown, version: 1 | 2): Resolution['checkIns'] {
  if (!isObject(value)) throw new Error('Invalid check-ins')
  const result: Resolution['checkIns'] = {}
  for (const [key, entry] of Object.entries(value)) {
    const month = Number(key)
    if (!Number.isInteger(month) || month < 0 || month > 11) throw new Error('Invalid month')
    const entries: unknown = version === 1 ? [entry] : entry
    if (!Array.isArray(entries)) throw new Error('Invalid check-ins')
    if (entries.length > 0) result[month] = entries.map((e, i) => parseCheckIn(e, `${month}-${i}`))
  }
  return result
}

/** Throws on anything it does not recognise, so the caller can keep a backup. */
export function parse(raw: string): Resolution[] {
  const data: unknown = JSON.parse(raw)
  if (!isObject(data) || (data.version !== 1 && data.version !== 2) || !Array.isArray(data.resolutions)) {
    throw new Error('Unrecognised data')
  }
  const version = data.version
  return data.resolutions.map((r: unknown) => {
    if (
      !isObject(r) || typeof r.id !== 'string' ||
      typeof r.title !== 'string' || !Number.isInteger(r.year)
    ) {
      throw new Error('Invalid resolution')
    }
    return {
      id: r.id,
      year: r.year as number,
      title: capitalizeFirst(r.title),
      why: typeof r.why === 'string' ? r.why : '',
      checkIns: parseCheckIns(r.checkIns, version),
    }
  })
}

export const serialize = (resolutions: Resolution[]) =>
  JSON.stringify({ version: 2, resolutions })

export type StorageProblem = 'unreadable' | 'unavailable' | null

export function load(): { resolutions: Resolution[]; problem: StorageProblem } {
  let raw: string | null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { resolutions: [], problem: 'unavailable' }
  }
  if (raw === null) return { resolutions: [], problem: null }
  try {
    return { resolutions: parse(raw), problem: null }
  } catch {
    try {
      // The next save overwrites STORAGE_KEY, so keep the original first.
      localStorage.setItem(BACKUP_KEY, raw)
    } catch {
      return { resolutions: [], problem: 'unavailable' }
    }
    return { resolutions: [], problem: 'unreadable' }
  }
}

/** False on a first visit. An empty list counts as data: it means someone has started their own. */
export function hasSavedData(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

export function save(resolutions: Resolution[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, serialize(resolutions))
    return true
  } catch {
    return false
  }
}
