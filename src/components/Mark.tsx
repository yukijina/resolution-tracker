import { MARK_PATH } from '../lib/marks'
import type { Status } from '../lib/model'

export function Mark({ status, className = 'size-5' }: { status: Status; className?: string }) {
  const filled = status === 'done'
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true"
      fill={filled ? 'currentColor' : 'none'} stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d={MARK_PATH[status]} />
    </svg>
  )
}

export const MARK_STYLE: Record<Status, string> = {
  on: 'bg-teal text-ink',
  off: 'bg-coral text-ink',
  done: 'bg-sun text-ink',
}
