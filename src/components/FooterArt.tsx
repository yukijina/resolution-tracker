import bottle from '../assets/bottle.svg'
import lighthouse from '../assets/lighthouse.svg'

/** Decorative pair for the footer note: a message kept safe in its bottle, and the home shore it stays near. */
export function BottleArt({ className }: { className: string }) {
  return <img src={bottle} alt="" className={className} />
}

export function LighthouseArt({ className }: { className: string }) {
  return <img src={lighthouse} alt="" className={className} />
}
