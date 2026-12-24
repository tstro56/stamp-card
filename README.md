# Stamp Card

A shared workout tracker: a weekly stamp card, a weight log with progress charts, and workouts you build yourself.

Live at https://tstro56.github.io/stamp-card/

- `index.html` is the app.
- `store.js` handles sign-in and saved data. It is built from `src/store.js`; edit that file, then run `npm install` and `npm run build`.
- `sw.js` keeps a copy of the app on the phone so it opens without signal. Raise the number in its first line when you change files.

Saved data lives in Firebase (project `stamp-card-4666b`). The values in `src/store.js` identify the project and are meant to be public. Access is controlled by the Firestore rules in the Firebase console, which list who may read and write.
