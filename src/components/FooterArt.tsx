/** Decorative pair for the footer note: a message kept safe in its bottle, and the home shore it stays near. */
export function BottleArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <g transform="rotate(24 32 34)">
        <path d="M29 5h6v8h-6z" className="fill-coral stroke-coral" strokeWidth="2" />
        <path d="M28 13h8v8c0 3 7 4 7 10v20a5 5 0 0 1-5 5H26a5 5 0 0 1-5-5V31c0-6 7-7 7-10z" className="fill-mint stroke-cerulean" strokeWidth="2.500" />
        <path d="M27 29h10v18H27z" className="fill-white stroke-white" strokeWidth="2" />
        <path d="M29 33h6M29 37h6" className="stroke-primary" strokeWidth="2" />
      </g>
      <path d="M3 48q7-5 14.500 0t14.500 0 14.500 0 14.500 0v6a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" className="fill-teal" />
      <path d="M3 54q7 4 14.500 0t14.500 0 14.500 0 14.500 0a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" className="fill-cerulean" />
    </svg>
  )
}

export function LighthouseArt({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} strokeLinecap="round" strokeLinejoin="round">
      <path d="M27 16L5 9v14zM37 16l22-7v14z" className="fill-apricot" />
      <path d="M27 22h10l4 29H23z" className="fill-white" />
      <path d="M26.200 28h11.600l1 7H25.200zM24.200 42h15.600l1 7H23.200z" className="fill-coral" />
      <path d="M27 22h10l4 29H23z" className="stroke-primary" fill="none" strokeWidth="2" />
      <path d="M28 12h8v9h-8z" className="fill-cream stroke-primary" strokeWidth="2" />
      <path d="M26 11l6-6 6 6zM25 22h14" className="fill-primary stroke-primary" strokeWidth="2.500" />
      <path d="M3 50q7-5 14.500 0t14.500 0 14.500 0 14.500 0v4a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" className="fill-teal" />
      <path d="M3 54q7 4 14.500 0t14.500 0 14.500 0 14.500 0a7 7 0 0 1-7 7H10a7 7 0 0 1-7-7z" className="fill-cerulean" />
    </svg>
  )
}
