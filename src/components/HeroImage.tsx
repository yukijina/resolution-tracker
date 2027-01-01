import hero from '../assets/hero.svg'

/**
 * Decorative header picture.
 * On phones it sits below the text and fades into the header's sky blue. From sm up it fills the header.
 */
export function HeroImage() {
  return (
    <img src={hero} alt="" fetchPriority="high"
      className="absolute inset-x-0 bottom-0 -z-10 h-72 w-full object-cover object-[92%_25%] sm:object-[86%_25%] max-sm:mask-t-from-95% sm:h-full" />
  )
}
