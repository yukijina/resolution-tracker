import type { CheckIn, Resolution, Status } from './model'

export const STORAGE_KEY = 'resolution-tracker:v1'
export const BACKUP_KEY = 'resolution-tracker:unreadable-backup'

const STATUSES: Status[] = ['on', 'off', 'done']
const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function parseCheckIns(value: unknown): Resolution['checkIns'] {
  if (!isObject(value)) throw new Error('Invalid check-ins')
  const result: Partial<Record<number, CheckIn>> = {}
  for (const [key, entry] of Object.entries(value)) {
    const month = Number(key)
    if (
      !Number.isInteger(month) || month < 0 || month > 11 ||
      !isObject(entry) || !STATUSES.includes(entry.status as Status)
    ) {
      throw new Error('Invalid check-in')
    }
    result[month] = {
      status: entry.status as Status,
      note: typeof entry.note === 'string' ? entry.note : '',
    }
  }
  return result
}

/** Throws on anything it does not recognise, so the caller can keep a backup. */
export function parse(raw: string): Resolution[] {
  const data: unknown = JSON.parse(raw)
  if (!isObject(data) || data.version !== 1 || !Array.isArray(data.resolutions)) {
    throw new Error('Unrecognised data')
  }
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
      title: r.title,
      why: typeof r.why === 'string' ? r.why : '',
      checkIns: parseCheckIns(r.checkIns),
    }
  })
}

export const serialize = (resolutions: Resolution[]) =>
  JSON.stringify({ version: 1, resolutions })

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

export function save(resolutions: Resolution[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, serialize(resolutions))
    return true
  } catch {
    return false
  }
}
