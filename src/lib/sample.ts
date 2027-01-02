import type { CheckIn, Resolution, Status, Today } from './model'

/** The sample is always seen from January 2027: one finished year, and one that has just begun. */
export const SAMPLE_TODAY: Today = { year: 2027, month: 0 }

/** The finished year, which the sample opens on. */
export const SAMPLE_FULL_YEAR = 2026

type Entry = [month: number, status: Status, note?: string]

function resolution(year: number, id: string, title: string, why: string, entries: Entry[]): Resolution {
  const checkIns: Partial<Record<number, CheckIn[]>> = {}
  entries.forEach(([month, status, note = ''], i) => {
    ;(checkIns[month] ??= []).push({ id: `${id}-${i}`, status, note })
  })
  return { id, year, title, why, checkIns }
}

export const SAMPLE: Resolution[] = [
  resolution(SAMPLE_FULL_YEAR, 'sample-run', 'Run a 10K', 'I want to feel strong, and to finish something I trained for.', [
    [0, 'on', 'Started Couch to 5K. Three runs a week, all of them slow.'],
    [1, 'off', 'Two weeks out with a cold.'],
    [2, 'on'],
    [3, 'on', 'First 5K without walking!'],
    [4, 'on', '8K on Sunday, and my knees are fine.'],
    [5, 'done', 'Riverside 10K in 1:02:41. Mia was waiting at the finish line.'],
  ]),
  resolution(SAMPLE_FULL_YEAR, 'sample-read', 'Read 12 books', 'Less scrolling before bed, more stories.', [
    [0, 'on', 'Finished one on the train.'],
    [1, 'on'],
    [2, 'on', 'Joined the library book club.'],
    [3, 'off', 'Gave up on a 700-page one. No regrets.'],
    [4, 'on'],
    [5, 'on', 'Halfway there: six down.'],
    [6, 'on', 'Two on holiday.'],
    [7, 'on'],
    [8, 'on', 'Ten down, two to go.'],
    [9, 'on', 'Number eleven is a good one.'],
    [10, 'on'],
    [11, 'done', 'Twelve! Finished the last one by the fire.'],
  ]),
  resolution(SAMPLE_FULL_YEAR, 'sample-app', 'Build my first app', 'To prove to myself that I can make something people use.', [
    [0, 'on', 'Finished the beginner course.'],
    [1, 'on'],
    [2, 'off', 'Busy month at work.'],
    [3, 'off', 'Stuck on the login page.'],
    [3, 'on', 'Dropped the login page. Much better.'],
    [4, 'on', 'First working version.'],
    [5, 'on'],
    [6, 'on', 'Five friends are testing it.'],
    [7, 'on', 'Fixed everything they found.'],
    [8, 'done', 'It’s live! 40 people used it in the first week.'],
  ]),
  resolution(SAMPLE_FULL_YEAR, 'sample-spanish', 'Hold a conversation in Spanish', 'So I can talk with Grandma Rosa without a translator.', [
    [0, 'on', '15 minutes a day.'],
    [1, 'on'],
    [2, 'on', 'Found a tutor for Thursdays.'],
    [3, 'on'],
    [4, 'off', 'Missed most lessons.'],
    [6, 'on', 'Back to it, with shorter lessons.'],
    [7, 'on', 'Ten whole minutes on the phone with Grandma!'],
    [8, 'on'],
    [9, 'off', 'Tutor was away, and I let it slide.'],
    [10, 'on', 'Booked lessons through to spring.'],
    [11, 'on', 'Followed most of the talk at Christmas dinner.'],
  ]),
  resolution(SAMPLE_FULL_YEAR, 'sample-save', 'Save for a trip to Portugal', 'Two weeks by the sea in spring.', [
    [0, 'on', 'Set up an automatic transfer.'],
    [1, 'on'],
    [2, 'on'],
    [3, 'on', 'A third of the way.'],
    [4, 'on'],
    [5, 'off', 'The car needed new brakes.'],
    [6, 'on'],
    [7, 'on', 'Sold my old bike and caught up.'],
    [8, 'on', 'Flights are paid for.'],
    [9, 'on'],
    [10, 'on', 'Found a little place near the beach.'],
    [11, 'on', 'Nearly there. Just spending money left.'],
  ]),

  resolution(2027, 'sample-half', 'Run a half marathon', 'The 10K was so much fun that I want to see how far I can go.', [
    [0, 'on', 'Picked a race in October and ran 5K on New Year’s Day.'],
  ]),
  resolution(2027, 'sample-cook', 'Learn ten family recipes', 'So the dishes I grew up with don’t get lost.', [
    [0, 'on', 'Made Grandma Rosa’s soup. She approved!'],
  ]),
]
