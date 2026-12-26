# Stamp Card

A shared workout tracker: a weekly stamp card, a weight log with progress charts, and workouts you build yourself.

Live at https://tstro56.github.io/stamp-card/

- `index.html` is the app. Its three styles (Printed, Bold, Quiet) and their colors are in `STYLES`; type and shape are in the `[data-st=…]` CSS.
- `classic.html` is the design from before December 25, 2026. Both read the same data; the switch is at the top of the Look panel and is remembered per device.
- `fonts/` holds the open-source fonts the styles use (SIL Open Font License).
- `store.js` handles sign-in and saved data. It is built from `src/store.js`; edit that file, then run `npm install` and `npm run build`.
- `sw.js` keeps a copy of the app on the phone so it opens without signal. Raise the number in its first line when you change files.

Saved data lives in Firebase (project `stamp-card-4666b`). The values in `src/store.js` identify the project and are meant to be public. Access is controlled by the Firestore rules in the Firebase console, which list who may read and write.
