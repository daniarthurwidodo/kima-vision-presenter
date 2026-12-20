# Kima Vision Presenter

Desktop presentation app, modelled on how ProPresenter works: pick a presentation, click a slide, it goes live on the chosen screens. Prototype.

## Using it

1. Add a presentation in the library, then **Edit text**. A blank line starts a new slide; a line such as `Verse 1` or `Chorus` names a group.
2. **Add background** for images (png, jpg, webp) or video (mp4, webm, played muted on a loop).
3. Under **Screens**, tick a display for **Audience** (background and text) or **Stage** (current text, next text and clock). Your own screen opens as a normal window; other displays are covered. A covered display shows one of the two; your own screen can show both.
4. Click a slide to go live.

| Key | Does |
| --- | --- |
| → / ← | Next / previous slide |
| F1 / F2 / F3 | Clear all / text / background (on a Mac, hold fn) |
| Esc | Close the output window that has focus |

Background files are not copied: keep them where they were added from.

## Requirements

- Node.js 26 (the version this was set up with)

## Setup

```sh
npm install   # also downloads the Electron binary
npm run dev
```

## Commands

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the app with hot reload        |
| `npm run build`     | Build into `out/`                    |
| `npm run typecheck` | Check TypeScript types               |
| `npm test`          | Build, then run the Playwright tests |

No installer packaging is set up yet.

## Settings

| Environment variable | Values                                    | Default |
| -------------------- | ----------------------------------------- | ------- |
| `LOG_LEVEL`          | `fatal`, `error`, `warn`, `info`, `debug` | `error` |

The app does not start if a value is invalid.

## Where data is stored

In Electron's `userData` folder:

- macOS: `~/Library/Application Support/kima-vision-presenter/`
- Windows: `%APPDATA%\kima-vision-presenter\`
- Linux: `~/.config/kima-vision-presenter/`

The database is `app.db`.

## Error log

`logs/error.log` in that folder records failures from the main process, the operator window and the output windows: uncaught errors, rejected promises, failed requests, crashes and failed page loads. One JSON object per line, on your computer only. Set `LOG_LEVEL` to change how much is written. The file is not rotated or cleared automatically.

## Stack

- Electron, electron-vite, React, TypeScript
- SQLite through Node's built-in `node:sqlite` (no native module to rebuild)
- Poppins font and Typicons icons, bundled with the app (no network needed)
- Zustand for UI state
- React Router for the operator and output views
- Radix Themes for components and colors, with dark (default) and light mode
- Motion (formerly Framer Motion) for animation
- pino for logging, Joi for settings validation
- Playwright for tests
