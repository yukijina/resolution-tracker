import type { Status } from './model'

/** Each status has its own shape as well as its own colour. Paths fit a 24x24 box. */
export const MARK_PATH: Record<Status, string> = {
  on: 'M5 12.5l4.5 4.500L19 7.500',
  off: 'M6 12h12',
  done: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900-5.200-2.900-5.200 2.900 1-5.900L3.500 9.700l5.900-.800z',
}
