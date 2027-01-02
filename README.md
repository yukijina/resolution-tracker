# Resolution Tracker

Set a few resolutions for the year, say why each one matters, and check in at least once a month.
Everything is stored in your browser. There is no backend and no account.

## Run it

```bash
npm install
npm run dev
```

`npm run art` redraws the low-poly illustrations in `src/assets` from `scripts/low-poly.mjs`.

`npm test` runs the unit tests. `npm run build` type-checks and writes a static site to `dist/`.

## Stack

- **Vite, React and TypeScript.** The types cover the saved data, where a mistake would cost someone their history.
- **Tailwind CSS v4**, through its Vite plugin. The theme is in `src/index.css`.
- **Vitest** for scoring and storage.
- **No React Router.** The app is one screen plus dialogs. Add it if pages need their own URL.
- **No state, form, date or image library.** React state, native `<dialog>` and form validation, and canvas are enough.

## How it works

- **Score:** a resolution that is Completed scores 100%. Otherwise it scores its share of check-ins that were On Track. The year is the average of the resolutions with at least one check-in, so skipped months don't lower it.
- **Check-ins:** a month can hold any number of them, and each one counts towards the score. The month shows Completed if any check-in is Completed, otherwise the latest one.
- **Months:** past and current months can be edited. Future months are locked. Once a resolution is Completed, the months after it are hidden. Check-ins already logged there are kept, and come back if the Completed check-in is changed or deleted.
- **Celebrations:** completing a resolution sets off confetti in Your year and leaves a "You made it!" banner on its card. Completing all of them adds a banner for the whole year. The confetti is CSS only, and is skipped when the device asks for reduced motion.
- **This month:** the blue section under the header is always there for the current year. It lists what still needs a check-in and adds a message that fits the month so far. The wording is in `encouragement` in `src/lib/model.ts`.
- **Years:** this year and next year always have a page. A past year has one only if it contains a resolution.
- **Sample data:** a first visit opens on a finished 2026, next to a 2027 with two resolutions just begun, and a button to start your own. It lives in `src/lib/sample.ts`, is never saved, and can't change saved data. Add `?sample` to the address to open it at any time.
- **Storage:** `localStorage` key `resolution-tracker:v1`. Older data with one check-in per month is still read, and is converted on the next save. Data that can't be read is copied to `resolution-tracker:unreadable-backup` before anything is overwritten.
- **Share card:** shows titles and statuses, never reasons or notes.

| Path | Contents |
| --- | --- |
| `src/lib/model.ts` | Types, month states, scoring |
| `src/lib/storage.ts` | Load, validate, save |
| `src/lib/useResolutions.ts` | State, saving, syncing between tabs |
| `src/lib/shareCard.ts` | Draws the PNG |
| `src/components/` | Picture header, Your Progress, month chart, 12-month cards, dialogs |
