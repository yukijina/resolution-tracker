import boat from '../assets/boat.svg'

/** Decorative scene for a year with no resolutions yet. */
export function PaperBoat({ className }: { className: string }) {
  return <img src={boat} alt="" className={className} />
}
