import type { ReactNode } from 'react'
import type { Status } from '../lib/model'

const CIRCLE: Record<Status, string> = {
  on: 'border-cerulean bg-sky',
  off: 'border-coral bg-apricot',
  done: 'border-teal bg-mint',
}

const SCENE: Record<Status, ReactNode> = {
  // Clear sky over calm water
  on: (
    <>
      <path d="M32 7v4M16.500 13.500l2.800 2.800M47.500 13.500l-2.800 2.800M10 29h4M54 29h-4" className="stroke-coral" strokeWidth="3" />
      <circle cx="32" cy="29" r="12" className="fill-coral" />
      <path d="M0 40q16-4 32 0t32 0v24H0z" className="fill-teal" />
      <path d="M0 51q16 3 32 0t32 0v13H0z" className="fill-cerulean" />
    </>
  ),
  // The sun is still there behind the cloud
  off: (
    <>
      <circle cx="42" cy="18" r="9" className="fill-coral" />
      <path d="M19 34a8 8 0 0 1 0-16 11 11 0 0 1 20-2 9 9 0 0 1 7 18z" className="fill-white" />
      <path d="M0 48q7 0 11-8 4 8 11 8t11-8q4 8 11 8t11-8q4 8 11 8v16H0z" className="fill-cerulean" />
      <path d="M0 57q6 0 10-6 4 6 11 6t11-6q4 6 11 6t11-6q4 6 11 6v8H0z" className="fill-primary" />
    </>
  ),
  // Land reached
  done: (
    <>
      <path d="M37 38V12" className="stroke-primary" strokeWidth="3" />
      <path d="M38 12l14 5-14 6z" className="fill-coral stroke-coral" strokeWidth="2" />
      <path d="M18 48c4-9 11-13 19-13s16 4 20 13z" className="fill-apricot" />
      <path d="M15 27v14H7z" className="fill-white" />
      <path d="M6 42h17l-4 7h-9z" className="fill-primary" />
      <path d="M0 47q16-3 32 0t32 0v17H0z" className="fill-teal" />
      <path d="M0 55q16 3 32 0t32 0v9H0z" className="fill-cerulean" />
    </>
  ),
}

/** Decorative: always show it next to the status name. */
export function WeatherScene({ status }: { status: Status }) {
  return (
    <span className={`block size-16 overflow-hidden rounded-full border sm:size-20 ${CIRCLE[status]}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true" className="size-full" strokeLinecap="round" strokeLinejoin="round">
        {SCENE[status]}
      </svg>
    </span>
  )
}
