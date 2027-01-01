import boat from '../assets/hero/boat.svg'
import cloudsFar from '../assets/hero/clouds-far.svg'
import cloudsNear from '../assets/hero/clouds-near.svg'
import glintA from '../assets/hero/glint-a.svg'
import glintB from '../assets/hero/glint-b.svg'
import gullFar from '../assets/hero/gull-far.svg'
import gullNear from '../assets/hero/gull-near.svg'
import pennant from '../assets/hero/pennant.svg'
import rays from '../assets/hero/rays.svg'
import sea from '../assets/hero/sea.svg'
import sky from '../assets/hero/sky.svg'

const LAYER = 'absolute inset-0 size-full max-w-none'

/** Every layer is drawn on the same canvas, so they line up without any positioning. */
const Layer = ({ src, className = '' }: { src: string; className?: string }) => (
  <img src={src} alt="" className={`${LAYER} ${className}`} />
)

/**
 * Decorative header scene.
 * On phones it sits below the text and fades into the header's sky blue. From sm up it fills the header.
 */
export function HeroImage() {
  return (
    <div aria-hidden="true" className="@container-size absolute inset-x-0 bottom-0 -z-10 h-72 overflow-hidden max-sm:mask-t-from-95% sm:h-full">
      {/* Covers the header at 16:9, like object-fit: cover. --x and --y choose which part shows. */}
      <div className="absolute top-[calc((100cqh-var(--w)*9/16)*var(--y))] left-[calc((100cqw-var(--w))*var(--x))] aspect-video w-(--w) [--w:max(100cqw,100cqh*16/9)] [--x:0.92] [--y:0.25] sm:[--x:0.86]">
        {/* The canvas is wider than the frame, so moving layers never show an edge. Origins below are points on it. */}
        <div className="absolute inset-y-0 -left-[8.929%] w-[117.857%]">
          <Layer src={sky} />
          <Layer src={rays} className="origin-[84.66%_16.27%] animate-[spin_150s_linear_infinite]" />
          <Layer src={cloudsFar} className="animate-[drift_48s_ease-in-out_infinite_alternate]" />
          <Layer src={cloudsNear} className="animate-[drift_34s_ease-in-out_-9s_infinite_alternate-reverse]" />
          <Layer src={gullFar} className="origin-[54.4%_45.6%] animate-[glide_19s_ease-in-out_infinite]" />
          <Layer src={gullNear} className="origin-[85.4%_30.5%] animate-[glide_15s_ease-in-out_-6s_infinite]" />
          <div className={`${LAYER} animate-[swell_9s_ease-in-out_infinite_alternate]`}>
            <Layer src={sea} />
            <Layer src={glintA} className="opacity-0 animate-[glint_5s_ease-in-out_infinite]" />
            <Layer src={glintB} className="opacity-0 animate-[glint_7s_ease-in-out_-3s_infinite]" />
          </div>
          <div className={`${LAYER} origin-[72.92%_82.14%] animate-[sail_6.5s_ease-in-out_infinite]`}>
            <Layer src={boat} />
            <Layer src={pennant} className="origin-[73.35%_12.3%] animate-[flutter_1.7s_ease-in-out_infinite_alternate]" />
          </div>
        </div>
      </div>
    </div>
  )
}
