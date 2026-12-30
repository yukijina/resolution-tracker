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
  on: 'border border-cerulean bg-sky text-ink',
  off: 'border border-coral bg-apricot text-ink',
  done: 'border border-teal bg-mint text-ink',
}
