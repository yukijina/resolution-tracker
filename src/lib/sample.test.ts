import { expect, it } from 'vitest'
import { cellState, doneMonth, isFuture, MONTH_INDEXES, monthCheckIns, monthTally, statusCounts, visibleMonths } from './model'
import { SAMPLE, SAMPLE_FULL_YEAR, SAMPLE_TODAY } from './sample'
import { parse, serialize } from './storage'

it('is valid saved data', () => expect(parse(serialize(SAMPLE))).toEqual(SAMPLE))

it('has unique ids', () => {
  const ids = SAMPLE.flatMap((r) => [r.id, ...MONTH_INDEXES.flatMap((m) => monthCheckIns(r, m).map((c) => c.id))])
  expect(new Set(ids).size).toBe(ids.length)
})

const full = SAMPLE.filter((r) => r.year === SAMPLE_FULL_YEAR)
const current = SAMPLE.filter((r) => r.year === SAMPLE_TODAY.year)

it('has nothing in the future, or after a resolution was completed', () => {
  for (const r of SAMPLE) {
    for (const m of MONTH_INDEXES.filter((m) => isFuture(r.year, m, SAMPLE_TODAY) || !visibleMonths(r).includes(m))) {
      expect(monthCheckIns(r, m)).toEqual([])
    }
  }
})

it('has one full year', () => {
  expect(full.length + current.length).toBe(SAMPLE.length)
  expect(full.filter((r) => doneMonth(r) !== null)).toHaveLength(3)
  for (const m of MONTH_INDEXES) expect(monthTally(full, m, SAMPLE_TODAY).total).toBeGreaterThan(0)
})

it('has two resolutions on track in the current year', () => {
  expect(current.map((r) => cellState(r, SAMPLE_TODAY.month, SAMPLE_TODAY))).toEqual(['on', 'on'])
  expect(statusCounts(current)).toEqual({ on: 2, off: 0, done: 0 })
})
