import { beforeEach, expect, it, vi } from 'vitest'
import type { Resolution } from './model'
import { BACKUP_KEY, load, save, STORAGE_KEY } from './storage'

const sample: Resolution[] = [
  { id: 'a', year: 2026, title: 'Read 12 books', why: 'Quiet evenings', checkIns: { 0: { status: 'on', note: 'Two down' }, 11: { status: 'done', note: '' } } },
]
let store: Map<string, string>

beforeEach(() => {
  store = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
  })
})

it('starts empty', () => expect(load()).toEqual({ resolutions: [], problem: null }))

it('round-trips resolutions and check-ins', () => {
  expect(save(sample)).toBe(true)
  expect(load()).toEqual({ resolutions: sample, problem: null })
})

it.each([
  'not json',
  '{"version":2,"resolutions":[]}',
  '{"version":1,"resolutions":[{"id":"a"}]}',
  '{"version":1,"resolutions":[{"id":"a","year":2026,"title":"t","checkIns":{"12":{"status":"on"}}}]}',
])('keeps a backup of data it cannot read: %s', (raw) => {
  store.set(STORAGE_KEY, raw)
  expect(load()).toEqual({ resolutions: [], problem: 'unreadable' })
  expect(store.get(BACKUP_KEY)).toBe(raw)
})

it('reports blocked storage instead of crashing', () => {
  const fail = () => { throw new Error('blocked') }
  vi.stubGlobal('localStorage', { getItem: fail, setItem: fail })
  expect(load().problem).toBe('unavailable')
  expect(save(sample)).toBe(false)
})
