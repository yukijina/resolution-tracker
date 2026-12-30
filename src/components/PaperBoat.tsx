/** Decorative scene for a year with no resolutions yet. */
export function PaperBoat({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 280 260" aria-hidden="true" className={className} strokeLinejoin="round" strokeLinecap="round">
      <clipPath id="paper-boat-scene"><circle cx="140" cy="130" r="124" /></clipPath>
      <g clipPath="url(#paper-boat-scene)">
        <path d="M0 0h280v260H0z" className="fill-sky" />
        <path d="M42 104a13 13 0 0 1 0-26 19 19 0 0 1 35-5 15 15 0 0 1 15 31z" className="fill-white" />
        <path d="M0 172q35-18 70 0t70 0 70 0 70 0v88H0z" className="fill-teal" />
      </g>
      <path d="M140 72V38" className="stroke-primary" strokeWidth="5" />
      <path d="M142 38l32 10-32 11z" className="fill-primary stroke-primary" strokeWidth="3" />
      <path d="M140 72l-40 74h40z" className="fill-apricot stroke-apricot" strokeWidth="4" />
      <path d="M140 72l40 74h-40z" className="fill-white stroke-white" strokeWidth="4" />
      <path d="M64 130l76 22 76-22-32 62H96z" className="fill-coral stroke-coral" strokeWidth="5" />
      <g clipPath="url(#paper-boat-scene)">
        <path d="M0 186q35 16 70 0t70 0 70 0 70 0v74H0z" className="fill-cerulean" />
        <path d="M0 220q35-14 70 0t70 0 70 0 70 0v40H0z" className="fill-primary" />
      </g>
      <path d="M200 74c9-6 17-3 21 9 5-12 13-15 22-9" className="stroke-primary" fill="none" strokeWidth="4.500" />
    </svg>
  )
}
