# Cueboard

Cueboard is a release tracker for songs and short films. It puts the target date, status, and next task on the same row so you can see what’s ready and what’s holding up a release.

[Open the live app](https://suryakarthik-1.github.io/cueboard/) · [Watch the desktop and mobile demo](https://suryakarthik-1.github.io/cueboard/demo/)

[![Cueboard’s desktop release board. Click to play the desktop and mobile walkthrough.](public/demo/poster.webp)](https://suryakarthik-1.github.io/cueboard/demo/)

In this 71-second launch video, follow **Tidal Cut** from its first entry on the desktop board to a scheduled release on mobile. The narration explains next-step suggestions, filters, and the overdue cue. Turn on English captions in the player if you’re watching without sound. [Download the MP4](https://suryakarthik-1.github.io/cueboard/demo/cueboard-demo.mp4).

## Try the board

1. Click **Add release** and enter a title, format, and target date. Pick a status and optionally add one next step, like “Upload subtitles.”
2. Use **Upcoming** for today and later, or **Past** for earlier dates. The format and status filters can be combined. A past release not marked **Released** gets an **Overdue** label.
3. Click a studio cue to open the next release or filter to overdue work. In the editor, **Suggest a next step** fills an empty field with a draft based on the format and status. You can change it before saving.
4. Click the pencil on any row to edit it. Save, then refresh to check that your changes are still there.

The first visit shows fictional releases dated relative to today. Edits are saved in `localStorage` for the current browser profile and site. They don’t sync across devices, and clearing site data removes them.

## Run locally

Use Node 22.13 or newer. From the repo root:

```sh
npm ci
npm run dev
```

Open the URL Vite prints. For a production build, run `npm run build`; `npm run preview` serves the contents of `dist` locally. GitHub Actions builds and publishes that folder to GitHub Pages.

## How it’s built

The app uses React, TypeScript, and Vite. There’s no backend, API key, or sign-in. Studio cues use the dates and statuses already on the board. Next-step drafts come from preset studio tasks, not an AI model.

| File | What’s there |
| --- | --- |
| `src/App.tsx` | The release board, date views, filters, and rows |
| `src/ReleaseEditor.tsx` | The add/edit dialog and form validation |
| `src/releases.ts` | Release types, sample data, date helpers, and local storage |
| `tests/board.spec.ts` | Browser checks for the main workflows and responsive layout |

On desktop, the table aligns dates and statuses so they’re easy to compare. On phones, rows stack without hiding the next step or edit button. Status labels use text as well as color, and the editor uses a native dialog for keyboard focus and Escape-to-close. The warm neutrals and waveform take a cue from ElevenLabs. I used Codex CLI with Taste Skill for a layout review. The waveform draws once, the view switch slides, and a saved row briefly lights up. Those effects turn off when the system requests reduced motion.

## Run the checks

```sh
npm run lint
npx playwright install chromium
npm test
```

The tests build the app, then check filtering, adding and editing releases, reload persistence, studio cues, next-step suggestions, keyboard navigation, reduced motion, and layout at widths from 320 to 1440 px. The phone-sized board and editor also run through axe.

## What I’d add next

A shared board so the editor and producer can update the same schedule from their own devices. I’d add a release owner alongside the next step so it’s clear who’s picking it up.