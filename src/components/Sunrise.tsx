import type { CSSProperties } from 'react'

const RAYS = Array.from({ length: 16 }, (_, i) => i * 22.5)

/** The sun climbs out of the sea as the year's score goes up. */
export function Sunrise({ score }: { score: number | null }) {
  const style = {
    '--score': score ?? 0,
    bottom: score === null ? '0.5rem' : 'calc(3.75rem + var(--score) * var(--rise))',
  } as CSSProperties
  return (
    <div className="absolute inset-0 -z-10 [--rise:0.25px] sm:[--rise:0.7px]">
      <div aria-hidden="true" className="absolute top-10 right-[42%] hidden h-7 w-24 rounded-full bg-white/70 lg:block" />
      <div aria-hidden="true" className="absolute top-14 right-[38%] hidden h-7 w-28 rounded-full bg-white/70 lg:block" />
      <div aria-hidden="true" className="absolute top-28 right-[4%] hidden h-6 w-24 rounded-full bg-white/70 lg:block" />

      <div style={style} className="absolute right-[10%] grid size-40 place-items-center transition-[bottom] duration-1000 ease-out sm:right-[6%] sm:size-44 lg:right-[12%] lg:size-48">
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

      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 w-full">
        <path d="M0 45C150 5 300 5 450 40S800 85 950 45s180-30 250-10v85H0z" className="fill-teal" />
        <path d="M0 65c200 35 350 25 550-5s400-15 650 20v40H0z" className="fill-cerulean" />
        <path d="M0 95c200-30 420-20 620 0s400 10 580-15v40H0z" className="fill-primary" />
      </svg>
    </div>
  )
}
