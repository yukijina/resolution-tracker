import { type CSSProperties, useLayoutEffect, useRef } from 'react'

const RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5)

/** Height in px of the middle wave where the boat sits each month. Update it if that wave's path changes. */
const WATERLINE = [33, 27, 27, 31, 38, 48, 57, 61, 60, 57, 50, 42]

/** The same wave's height at the left edge, where the boat sails in. */
const EDGE_WATERLINE = 44

const boatAt = (month: number) => ({
  left: `${8 + (84 * month) / 11}%`,
  bottom: `${(WATERLINE[month] ?? 0) - 5}px`,
})

/** Sails in from the left edge, over each month's wave height, to where the boat is styled to sit. */
function sailIn(el: HTMLElement, month: number) {
  const edge = `${EDGE_WATERLINE - 5}px`
  // Distances are in % of the header's width, so the boat keeps an even pace between keyframes.
  const total = 16 + (84 * month) / 11
  return el.animate(
    [
      { left: '-8%', bottom: edge, offset: 0 },
      { left: '0%', bottom: edge, offset: 8 / total },
      // No final keyframe: it ends at the element's own position, even if the year changes on the way.
      ...Array.from({ length: month }, (_, m) => ({ ...boatAt(m), offset: (16 + (84 * m) / 11) / total })),
    ],
    { duration: 1500 + month * 250, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' },
  )
}

// The wave paths run 40 units past each side and 10 below, so no edge shows as they sway. Keep --sway under 40.
const WAVES = 'absolute inset-x-0 bottom-0 h-24 w-full'

/** The sun climbs out of the sea as the year's score goes up. The boat crosses it as the months pass. */
export function Sunrise({ score, month }: { score: number | null; month: number }) {
  const sun = {
    '--score': score ?? 0,
    bottom: score === null ? '0.5rem' : 'calc(3.75rem + var(--score) * var(--rise))',
  } as CSSProperties
  const boat = useRef<HTMLDivElement>(null)
  const firstMonth = useRef(month)
  // Once per page load. A layout effect, so the boat never flashes at its destination first.
  useLayoutEffect(() => {
    if (!boat.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const voyage = sailIn(boat.current, firstMonth.current)
    return () => voyage.cancel()
  }, [])
  return (
    <div className="absolute inset-0 -z-10 [--rise:0.25px] sm:[--rise:0.7px]">
      <Cloud className="top-9 right-[38%] w-32" />
      <Cloud className="top-28 right-4 w-20" />
      <Gull className="bottom-44 left-[12%] w-8 sm:hidden lg:top-32 lg:left-[52%] lg:block" />
      <Gull className="bottom-38 left-[25%] w-5 sm:hidden lg:top-40 lg:left-[57%] lg:block" />

      <div style={sun} className="absolute right-[10%] grid size-40 place-items-center transition-[bottom] duration-1000 ease-out sm:right-[6%] sm:size-44 lg:right-[12%] lg:size-48">
        <svg viewBox="0 0 200 200" aria-hidden="true" className="absolute inset-0 size-full">
          {RAYS.map((a, i) => (
            <line key={a} x1="100" y1={i % 2 ? 14 : 5} x2="100" y2="22" transform={`rotate(${a} 100 100)`}
              className="stroke-coral" strokeWidth="7" strokeLinecap="round" />
          ))}
          <circle cx="100" cy="100" r="68" className="fill-coral" />
        </svg>
        {score !== null && (
          <p className="relative text-center">
            <span className="block font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl">{score}%</span>
            <span className="text-sm font-semibold"><span className="sr-only">progress </span>score</span>
          </p>
        )}
      </div>

      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true" className={WAVES}>
        <path d="M-40 56L0 45C150 5 300 5 450 40S800 85 950 45s180-30 250-10l40 11V130H-40z" className="animate-[sway_12s_ease-in-out_infinite] fill-teal [--sway:32px]" />
      </svg>
      <div ref={boat} style={boatAt(month)} className="absolute w-12 -translate-x-1/2 transition-[left,bottom] duration-1000 ease-in-out sm:w-14">
        <Sailboat />
      </div>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true" className={WAVES}>
        <path d="M-40 58L0 65c200 35 350 25 550-5s400-15 650 20l40 6V130H-40z" className="animate-[sway_10s_ease-in-out_infinite] fill-cerulean [--sway:-18px]" />
        <path d="M-40 101L0 95c200-30 420-20 620 0s400 10 580-15l40-6V130H-40z" className="animate-[sway_8s_ease-in-out_infinite] fill-primary [--sway:32px]" />
      </svg>
    </div>
  )
}

function Sailboat() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="block w-full origin-bottom animate-bob" strokeLinejoin="round">
      <path d="M31 5v42" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 4l-11 4 11 4z" className="fill-coral" />
      <path d="M35 11c12 8 18 18 19 30H35z" className="fill-white" />
      <path d="M27 18c-3 11-8 18-15 23h15z" className="fill-cream" />
      <path d="M6 46h52c-3 10-9 16-16 16H22C14 62 8 56 6 46z" className="fill-primary" />
    </svg>
  )
}

function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 128 56" aria-hidden="true" className={`absolute hidden lg:block ${className}`}>
      <path d="M22 56a20 20 0 0 1-2-40 18 18 0 0 1 14 4 28 28 0 0 1 52-4 22 22 0 0 1 20 6 17 17 0 0 1 2 34z" className="fill-white/70" />
    </svg>
  )
}

function Gull({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 14" aria-hidden="true" className={`absolute h-auto ${className}`}>
      <path d="M2 5c6-4 11-2 14 6 3-8 8-10 14-6" className="stroke-primary" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
