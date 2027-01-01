const BUNTING = [
  { d: 'M25 27l17 6-11 12z', fill: 'fill-coral' },
  { d: 'M54 36l18 3-9 13z', fill: 'fill-white' },
  { d: 'M84 40l18 0-9 14z', fill: 'fill-teal' },
  { d: 'M114 40l18-2-7 14z', fill: 'fill-white' },
  { d: 'M143 36l17-6-4 15z', fill: 'fill-coral' },
]

/** Decorative scene for a year with every resolution completed: the boat is home and the flags are out. */
export function HarborArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 184 132" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="92" cy="82" r="27" className="fill-coral" />
      <path d="M92 47v-5M67 57l-4-4M117 57l4-4M57 80h-5M127 80h5" className="stroke-coral" strokeWidth="4" />
      <path d="M104 106c7-15 20-22 36-22s29 7 36 22z" className="fill-white" />
      <path d="M14 20q78 40 156 0" className="stroke-primary" fill="none" strokeWidth="2.500" />
      {BUNTING.map(({ d, fill }) => <path key={d} d={d} className={fill} />)}
      <path d="M14 108V20M170 108V20" className="stroke-primary" strokeWidth="4" />
      <g className="origin-bottom animate-bob [transform-box:fill-box]">
        <path d="M56 58v42" className="stroke-primary" strokeWidth="3" />
        <path d="M60 62c10 7 15 16 16 27H60z" className="fill-white" />
        <path d="M52 68c-3 10-7 16-13 21h13z" className="fill-cream" />
        <path d="M32 95h48c-3 9-8 14-14 14H46c-7 0-12-5-14-14z" className="fill-primary" />
      </g>
      <path d="M6 105q21.500-7 43 0t43 0 43 0 43 0v10a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12z" className="fill-teal" />
      <path d="M6 115q21.500 6 43 0t43 0 43 0 43 0a12 12 0 0 1-12 12H18a12 12 0 0 1-12-12z" className="fill-cerulean" />
    </svg>
  )
}
