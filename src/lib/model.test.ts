import { describe, expect, it } from 'vitest'
import { capitalizeFirst, cellState, cheerText, encouragement, monthTally, progressText, resolutionScore, type Resolution, type Status, summaryText, statusCounts, visibleMonths, yearPages, yearScore } from './model'

const make = (statuses: Partial<Record<number, Status | Status[]>>, year = 2026): Resolution => ({
  id: 'x', year, title: 'Run a 10K', why: 'private reason',
  checkIns: Object.fromEntries(
    Object.entries(statuses).map(([m, value]) => [
      m, [value!].flat().map((status, i) => ({ id: `${m}-${i}`, status, note: 'private note' })),
    ]),
  ),
})
const june = { year: 2026, month: 5 }

it.each([
  ['read 12 books', 'Read 12 books'],
  ['learn iOS and SQL', 'Learn iOS and SQL'],
  ['Run a 10K', 'Run a 10K'],
  ['élan vital', 'Élan vital'],
  ['10k run', '10k run'],
  ['', ''],
])('capitalizes only the first letter: %s', (typed, shown) => expect(capitalizeFirst(typed)).toBe(shown))

it('gives past years a page only if they have a resolution', () => {
  expect(yearPages([], june)).toEqual([2026, 2027])
  expect(yearPages([make({}, 2026), make({}, 2023), make({}, 2023)], june)).toEqual([2023, 2026, 2027])
})

it('cheers once something is completed', () => {
  const done = make({ 2: 'done' })
  const going = make({ 2: 'on' })
  expect(cheerText(2026, [], june)).toBeNull()
  expect(cheerText(2026, [going], june)).toBeNull()
  expect(cheerText(2026, [done, going, going], june)).toBe('1 down, 2 to go. Keep sailing!')
  expect(cheerText(2026, [done, going], june)).toBe('1 down, just 1 to go. Land ahoy!')
  expect(cheerText(2026, [done, done], june)).toBe('Every 2026 resolution is complete.')
  expect(cheerText(2025, [done, going], june)).toBe('You completed 1 of 2 in 2025. Well sailed!')
})

describe('encouragement', () => {
  const say = (...list: Resolution[]) => encouragement(list, june)
  const [on, off, open] = [make({ 5: 'on' }), make({ 5: 'off' }), make({})]

  it('asks about the month until something is checked in', () => {
    expect(say(open)).toMatchObject({ mood: null, title: 'How is June going?', text: expect.stringContaining('quick check-in') })
    expect(say(make({ 2: 'off', 4: 'on' })).text).toContain('doing well')
    expect(say(make({ 2: 'on', 4: 'off' })).text).toContain('fresh start')
  })
  it('counts what is left part way through', () => {
    expect(say(on, open, open)).toMatchObject({ mood: 'on', title: 'How is June going?', text: 'Off to a great start! 2 more to check in.' })
    expect(say(off, open)).toMatchObject({ mood: 'off', text: expect.stringContaining('still time') })
    expect(say(on, off, open).text).toContain('that’s normal')
  })
  it('sums up once everything is checked in', () => {
    expect(say(on, on)).toMatchObject({ mood: 'on', title: 'June is going well!' })
    expect(say(off, off)).toMatchObject({ mood: 'off', title: 'Rough seas don’t last' })
    expect(say(on, off)).toMatchObject({ mood: 'on', text: expect.stringContaining('1 of 2 on track in June') })
  })
  it('follows the latest check-in of the month', () => {
    expect(say(make({ 5: ['off', 'on'] })).title).toBe('June is going well!')
  })
  it('leaves out resolutions completed earlier', () => {
    expect(say(make({ 2: 'done' }), off)).toMatchObject({ mood: 'off', title: 'Rough seas don’t last' })
    expect(say(make({ 2: 'done' }), make({ 5: 'done' }))).toMatchObject({ mood: 'done', title: 'You did it!' })
  })
})

describe('scores', () => {
  it('has no score before the first check-in', () => {
    expect(resolutionScore(make({}))).toBeNull()
    expect(yearScore([])).toBeNull()
    expect(yearScore([make({})])).toBeNull()
  })
  it('is the share of check-ins on track', () => {
    expect(resolutionScore(make({ 0: 'on', 1: 'off', 2: 'on', 3: 'on' }))).toBe(75)
  })
  it('counts every check-in in a month', () => {
    expect(resolutionScore(make({ 0: ['on', 'off', 'on'], 1: 'on' }))).toBe(75)
    expect(resolutionScore(make({ 0: ['off', 'done', 'off'] }))).toBe(100)
  })
  it('is 100 once done, whatever came before', () => {
    expect(resolutionScore(make({ 0: 'off', 1: 'off', 2: 'done' }))).toBe(100)
  })
  it('averages only resolutions with check-ins', () => {
    expect(yearScore([make({ 0: 'on' }), make({ 0: 'off' }), make({})])).toBe(50)
    expect(yearScore([make({ 0: 'done' }), make({ 0: 'on', 1: 'off', 2: 'off' })])).toBe(67)
  })
})

describe('year stats', () => {
  it('counts check-ins by status', () => {
    expect(statusCounts([make({ 0: 'on', 1: 'off' }), make({ 0: 'on', 1: 'done' })])).toEqual({ on: 2, off: 1, done: 1 })
  })
  it('counts every check-in by status, but each resolution once per month', () => {
    const list = [make({ 0: ['off', 'on'] }), make({ 0: ['on', 'off', 'off'] })]
    expect(statusCounts(list)).toEqual({ on: 2, off: 3, done: 0 })
    expect(monthTally(list, 0, june)).toEqual({ good: 1, total: 2 })
  })
  it('tallies a month, counting finished resolutions up to today only', () => {
    const list = [make({ 0: 'done' }), make({ 3: 'off' }), make({})]
    expect(monthTally(list, 3, june)).toEqual({ good: 1, total: 2 })
    expect(monthTally(list, 8, june)).toEqual({ good: 0, total: 0 })
  })
})

describe('cellState', () => {
  it('opens past and current months and locks later ones', () => {
    const r = make({})
    expect(cellState(r, 0, june)).toBe('open')
    expect(cellState(r, 5, june)).toBe('open')
    expect(cellState(r, 6, june)).toBe('future')
    expect(cellState(make({}, 2027), 0, june)).toBe('future')
    expect(cellState(make({}, 2025), 11, june)).toBe('open')
  })
  it('shows the latest of several check-ins, unless one is Completed', () => {
    expect(cellState(make({ 0: ['on', 'off'] }), 0, june)).toBe('off')
    expect(cellState(make({ 0: ['off', 'on'] }), 0, june)).toBe('on')
    expect(cellState(make({ 0: ['done', 'off'] }), 0, june)).toBe('done')
  })
  it('carries Completed forward, over any later check-ins', () => {
    const r = make({ 2: 'done', 4: 'on' })
    expect(cellState(r, 1, june)).toBe('open')
    expect(cellState(r, 2, june)).toBe('done')
    expect(cellState(r, 3, june)).toBe('carried')
    expect(cellState(r, 4, june)).toBe('carried')
    expect(cellState(r, 11, june)).toBe('carried')
  })
})

describe('months after Completed', () => {
  it('shows months up to and including the one marked Completed', () => {
    expect(visibleMonths(make({ 4: 'done' }))).toEqual([0, 1, 2, 3, 4])
    expect(visibleMonths(make({ 11: 'done' }))).toHaveLength(12)
    expect(visibleMonths(make({ 4: 'on' }))).toHaveLength(12)
  })
  it('leaves hidden check-ins out of the totals', () => {
    const list = [make({ 3: 'on', 4: 'done', 5: 'off' })]
    expect(statusCounts(list)).toEqual({ on: 1, off: 0, done: 1 })
    expect(monthTally(list, 5, june)).toEqual({ good: 1, total: 1 })
  })
})

it('describes progress and leaves private text out of the summary', () => {
  expect(progressText(make({ 4: 'done' }))).toBe('Completed in May')
  const text = summaryText(2026, [make({ 0: 'on', 1: 'off' })])
  expect(text).toBe('My 2026 resolutions: 50%\n• Run a 10K: 1 of 2 check-ins on track')
})
