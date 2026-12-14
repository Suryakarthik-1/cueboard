# Cueboard

Cueboard is a small release tracker for songs and short films. It shows what’s coming up and the next thing that needs doing, like approving a cover or uploading subtitles.

[Try Cueboard](https://suryakarthik-1.github.io/cueboard/)

## Run locally

Use Node 22.13 or newer.

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The sample titles are fictional, and their dates are relative to the day you open the board. Try adding a release or changing the status on **Glass Hours**, then refresh to check that your edit is still there.

The Upcoming and Past views use the target date. A past release that isn’t marked Released shows an Overdue label. Edits stay in this browser. There’s no account or team sync.

## Checks

```sh
npm run lint
npx playwright install chromium
npm test
```

The browser tests cover filters, editing, persistence, keyboard access, and layout at phone and desktop widths. The app is built with React, TypeScript, and Vite. The visual reference was ElevenLabs’ warm neutrals and waveform motif. Codex and the Taste Skill helped review the layout.

Next, I’d add a shared board so the editor and producer can update the same release schedule.
