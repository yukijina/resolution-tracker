import { beforeEach, expect, it, vi } from 'vitest'
import type { Resolution } from './model'
import { BACKUP_KEY, hasSavedData, load, save, STORAGE_KEY } from './storage'

const sample: Resolution[] = [
  { id: 'a', year: 2026, title: 'Read 12 books', why: 'Quiet evenings', checkIns: {
    0: [{ id: 'c1', status: 'on', note: 'Two down' }, { id: 'c2', status: 'off', note: 'Slow week' }],
    11: [{ id: 'c3', status: 'done', note: '' }],
  } },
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

it('tells a first visit from an empty list', () => {
  expect(hasSavedData()).toBe(false)
  save([])
  expect(hasSavedData()).toBe(true)
})

it('round-trips resolutions and check-ins', () => {
  expect(save(sample)).toBe(true)
  expect(load()).toEqual({ resolutions: sample, problem: null })
})

it('capitalizes titles saved in lowercase', () => {
  save([{ ...sample[0]!, title: 'learn SQL' }])
  expect(load().resolutions[0]!.title).toBe('Learn SQL')
})

it('reads version 1 data, which had one check-in per month', () => {
  store.set(STORAGE_KEY, JSON.stringify({ version: 1, resolutions: [
    { id: 'a', year: 2026, title: 'Run a 10K', why: '', checkIns: { 0: { status: 'on', note: 'Hi' }, 2: { status: 'done', note: '' } } },
  ] }))
  const { resolutions, problem } = load()
  expect(problem).toBeNull()
  expect(resolutions[0]!.checkIns).toEqual({
    0: [{ id: '0-0', status: 'on', note: 'Hi' }],
    2: [{ id: '2-0', status: 'done', note: '' }],
  })
  save(resolutions)
  expect(load()).toEqual({ resolutions, problem: null })
})

it.each([
  'not json',
  '{"version":3,"resolutions":[]}',
  '{"version":2,"resolutions":[{"id":"a","year":2026,"title":"t","checkIns":{"0":{"status":"on"}}}]}',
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
