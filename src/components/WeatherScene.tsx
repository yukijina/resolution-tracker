import landReached from '../assets/weather-done.svg'
import roughSea from '../assets/weather-off.svg'
import clearSky from '../assets/weather-on.svg'
import type { Status } from '../lib/model'

const CIRCLE: Record<Status, string> = {
  on: 'border-ocean bg-sky',
  off: 'border-pink bg-blush',
  done: 'border-gold bg-sky',
}

const SCENE: Record<Status, string> = { on: clearSky, off: roughSea, done: landReached }

/** Decorative: always show it next to the status name. */
export function WeatherScene({ status }: { status: Status }) {
  return (
    <span className={`block size-16 overflow-hidden rounded-full border sm:size-20 ${CIRCLE[status]}`}>
      <img src={SCENE[status]} alt="" className="size-full" />
    </span>
  )
}
