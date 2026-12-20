# Kima Vision Presenter

Desktop app built with Electron, React, Vite and TypeScript, with SQLite storage.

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

The database is `app.db` and the log is `logs/app.log`.

## Stack

- Electron, electron-vite, React, TypeScript
- SQLite through Node's built-in `node:sqlite` (no native module to rebuild)
- Poppins font and Typicons icons, bundled with the app (no network needed)
- Zustand for UI state
- Radix Themes for components and colors, with light and dark mode
- Motion (formerly Framer Motion) for animation
- pino for logging, Joi for settings validation
- Playwright for tests
