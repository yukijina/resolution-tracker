import { useCallback, useEffect, useRef, useState } from 'react'
import { capitalizeFirst, type CheckIn, monthCheckIns, type Resolution, type Status, type Today } from './model'
import { SAMPLE } from './sample'
import { load, parse, save, STORAGE_KEY, type StorageProblem } from './storage'

// crypto.randomUUID is missing on plain http, such as a phone opening the dev server.
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

/** With `sample`, works on the sample data instead, and never reads or writes saved data. */
export function useResolutions(sample: boolean) {
  const [initial] = useState(() => (sample ? { resolutions: SAMPLE, problem: null } : load()))
  const [resolutions, setResolutions] = useState(initial.resolutions)
  const [problem, setProblem] = useState<StorageProblem>(initial.problem)
  const current = useRef(initial.resolutions)

  // Saves only on a user change, so opening the app never rewrites stored data.
  const change = useCallback((fn: (list: Resolution[]) => Resolution[]) => {
    current.current = fn(current.current)
    setResolutions(current.current)
    if (!sample && !save(current.current)) setProblem('unavailable')
  }, [sample])

  // Follow edits made in another tab, so this one does not overwrite them later.
  useEffect(() => {
    if (sample) return
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY && e.key !== null) return
      try {
        current.current = e.newValue === null ? [] : parse(e.newValue)
        setResolutions(current.current)
      } catch {
        // Written by a version this tab does not understand: keep what is on screen.
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [sample])

  const add = (year: number, title: string, why: string) =>
    change((list) => [...list, { id: newId(), year, title: capitalizeFirst(title), why, checkIns: {} }])

  const edit = (id: string, title: string, why: string) =>
    change((list) => list.map((r) => (r.id === id ? { ...r, title: capitalizeFirst(title), why } : r)))

  const remove = (id: string) => change((list) => list.filter((r) => r.id !== id))

  const changeMonth = (id: string, month: number, fn: (entries: CheckIn[]) => CheckIn[]) =>
    change((list) =>
      list.map((r) => {
        if (r.id !== id) return r
        const checkIns = { ...r.checkIns }
        const entries = fn(monthCheckIns(r, month))
        if (entries.length > 0) checkIns[month] = entries
        else delete checkIns[month]
        return { ...r, checkIns }
      }),
    )

  const addCheckIn = (id: string, month: number, status: Status, note: string) =>
    changeMonth(id, month, (entries) => [...entries, { id: newId(), status, note }])

  const editCheckIn = (id: string, month: number, checkIn: CheckIn) =>
    changeMonth(id, month, (entries) => entries.map((c) => (c.id === checkIn.id ? checkIn : c)))

  const removeCheckIn = (id: string, month: number, checkInId: string) =>
    changeMonth(id, month, (entries) => entries.filter((c) => c.id !== checkInId))

  return { resolutions, problem, add, edit, remove, addCheckIn, editCheckIn, removeCheckIn }
}

const readToday = (): Today => {
  const now = new Date()
  return { year: now.getFullYear(), month: now.getMonth() }
}

/** Refreshes when the tab is shown again, so a tab left open moves into the new month. */
export function useToday(): Today {
  const [today, setToday] = useState(readToday)
  useEffect(() => {
    const refresh = () =>
      setToday((old) => {
        const next = readToday()
        return next.year === old.year && next.month === old.month ? old : next
      })
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  return today
}
