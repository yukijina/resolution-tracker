import { type CSSProperties, useEffect, useRef } from 'react'
import { MARK_PATH } from '../lib/marks'

const COLORS = ['text-coral', 'text-teal', 'text-apricot', 'text-cerulean', 'text-primary']

/** Spreads values evenly over 0 to 1 without looking regular, and the same way on every render. */
const scatter = (i: number, step: number) => (i * step) % 1

const PIECES = Array.from({ length: 48 }, (_, i) => ({
  shape: i % 3,
  color: COLORS[i % COLORS.length],
  style: {
    left: `${4 + 92 * scatter(i, 0.618)}%`,
    animationDelay: `${0.35 + 0.35 * scatter(i, 0.382)}s`,
    '--drift': `${-70 + 140 * scatter(i, 0.755)}px`,
    '--lift': `${-90 - 130 * scatter(i, 0.569)}px`,
    '--fall': `${90 + 110 * scatter(i, 0.293)}px`,
    '--spin': `${-540 + 1080 * scatter(i, 0.847)}deg`,
  } as CSSProperties,
}))

/** One burst of confetti over its positioned parent, which it also scrolls into view. Decorative. */
export function Celebration() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    ref.current?.parentElement?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
  }, [])
  return (
    // Clipped only sideways, so pieces can leave the card without widening the page.
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-x-clip motion-reduce:hidden">
      {PIECES.map(({ shape, color, style }, i) => (
        <svg key={i} viewBox="0 0 24 24" style={style} fill="currentColor"
          className={`absolute top-1/2 size-4 animate-confetti ${color}`}>
          {shape === 0 && <path d={MARK_PATH.done} />}
          {shape === 1 && <rect x="7" y="3" width="10" height="18" rx="2" />}
          {shape === 2 && <circle cx="12" cy="12" r="7" />}
        </svg>
      ))}
    </div>
  )
}
