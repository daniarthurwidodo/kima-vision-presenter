# AGENTS.md

Instructions for coding agents. Setup and commands are in [README.md](README.md).

## Architecture

Electron app in two processes. Main is split by feature (modules), the renderer by component. SQLite lives in main only.

```
Renderer (React)                 Preload            Main (Node)
component → hook → store  ──→  window.appApi  ──→  <feature>.ipc → service → repository → SQLite
                               (IPC bridge)
store  ←────────  change events (live, displays)  ←────────  main
```

**Two kinds of window.** One operator window (route `/`) and one output window per chosen display and role: audience (route `/audience`) and stage (route `/stage`). Main holds the only live state and sends every change to all windows; a new window asks for the current state. Outputs close with the operator window.

Types and channel names for the bridge are in `src/shared/`.

**Startup** (`src/main/index.ts`): validate settings → create logger → wait for Electron ready → register the media scheme (before ready) → show splash → open database → run migrations → `registerModules` → load operator window hidden → show it and close splash. A failure is logged, shown in a dialog, and the app exits.

**Decisions**

| Choice | Reason |
| ------ | ------ |
| `node:sqlite`, not a native SQLite package | Built into Electron's Node: nothing to rebuild |
| `electron-vite` | One config builds main, preload and renderer into `out/` |
| Preload built as CommonJS | A sandboxed preload cannot be an ES module |
| `void start()`, no top-level await in main | Top-level await blocks Electron's ready event |
| `kima-media://item/<id>` for backgrounds | The renderer names a registered item, never a file path. The handler answers byte ranges so video loops |
| `HashRouter` | The built app loads from `file://` |
| Output windows are borderless windows over the display | Instant, no separate macOS Space. The operator's own display gets a normal window |
| Content Security Policy added on build only | The dev server needs an inline script the policy blocks |
| `postinstall` runs `install-electron` | Electron no longer downloads its binary on install, and `electron-vite` needs it |
| Fonts and icons installed as packages | App works offline and passes the policy |

### Layout

| Path                    | Holds                                             |
| ----------------------- | ------------------------------------------------- |
| `src/main/index.ts`     | Startup only: wires core and modules together     |
| `src/main/core/`        | Shared by modules: database, logger, settings, window |
| `src/main/migrations/`  | Versioned schema changes                          |
| `src/main/modules/`     | One folder per feature (see below)                |
| `src/preload/`          | The only bridge between main and renderer         |
| `src/renderer/src/`     | React UI: screens, then components                   |
| `src/shared/`           | Types and IPC channel names used by both sides    |
| `tests/`                | Playwright tests                                  |

### Main process modules

A feature lives in `src/main/modules/<feature>/`, as in `appInfo`:

| File                      | Does                                      | May use              |
| ------------------------- | ----------------------------------------- | -------------------- |
| `<feature>.model.ts`      | Type, Joi schemas, row mapping            | Joi, `core/validate` |
| `<feature>.repository.ts` | SQL and result mapping, no business rules | database             |
| `<feature>.service.ts`    | Business rules; no Electron imports       | repository           |
| `<feature>.ipc.ts`        | Registers IPC handlers, validates input   | service, `ipcMain`   |

- Add a feature: create its folder, put its channel and types in `src/shared/`, expose it in `src/preload/`, register it in `src/main/registerModules.ts`.
- A module does not import another module's repository. Call its service.
- Register a new module in `src/main/registerModules.ts`. Use the `handle` passed in, not `ipcMain`, so failures are logged.
- `live` and `outputs` keep state in memory and have no repository.
- `core/` does not import from `modules/`.

### Models and migrations

- One model per table. All input goes through the model's Joi schema, in the service, before it reaches SQL. Unknown fields are rejected.
- A schema change is a new file in `src/main/migrations/` with `up` and `down`, added to the end of `MIGRATIONS` with the next version number. Never edit one that has shipped.
- The applied version is SQLite's `user_version`. Each migration runs in a transaction.
- Deleting sets `deleted_at`; queries filter `deleted_at IS NULL`.

### Operator layout

Modelled on ProPresenter's main window: toolbar; library and playlists on the left; slides in the middle; live preview, clear strip and screens on the right; media bin under the left two. Grid areas are in `screens/OperatorScreen/operatorScreen.css`. Copy the workflow and layout only, never ProPresenter's logo, icons or artwork. Add a control only when it does something.

On macOS the toolbar is also the title bar: it drags the window, so anything clickable in it needs `-webkit-app-region: no-drag`.

### Splash screen

`src/renderer/splash.html` is a second, plain page (no React, no preload). `src/main/core/splash.ts` updates its progress bar; the steps are `STARTUP_STEPS` in `src/main/index.ts`. A new startup step gets an entry there. It stays up for at least `MIN_VISIBLE_MS`. In tests, use `runApp` from `tests/support/app.ts`; `firstWindow()` is the splash.

### Renderer layers

```
App (theme, motion) → screens/ → components/ → shared/
```

| Folder          | Holds                                                          |
| --------------- | -------------------------------------------------------------- |
| `App.tsx`       | App-wide providers, and which screen shows                     |
| `screens/`      | One folder per full view: lays out components. No data logic  |
| `components/`   | UI pieces, each with its own hook and store                    |
| `shared/`       | Hooks, stores and settings used in more than one place         |

A layer imports only from layers to its right. A screen does not import another screen. `App.tsx` routes between `OperatorScreen`, `AudienceScreen` and `StageScreen`; route paths are in `src/shared/routes.ts`. Outputs have no theme, controls or animation: audience shows `shared/SlideCanvas`, stage shows the current text, the next text and a clock. A display covered by an output holds one role; the operator's own display can hold both, as windows.

### Renderer components

Each component lives in `src/renderer/src/components/<Component>/` with everything only it uses, as in `AppInfoStatus`:

| File             | Does                                                       |
| ---------------- | ---------------------------------------------------------- |
| `<Component>.tsx` | UI only: markup from props or its hook                    |
| `use<Name>.ts`   | Stateful logic for the component                           |
| `<name>Store.ts` | Zustand store, when state is shared |

- Add only the files a component needs. `ThemeToggle` is a single file.
- A component reaches `window.appApi` through its hook or a store, never in markup. Wrap calls in `shared/attempt.ts` so failures show a message.
- When a second component needs a hook or store, move it to `src/renderer/src/shared/`.
- Handle loading and error states before showing data.
- Use Radix Themes components and its color and space props. Colours live in `shared/palette.css` (light and dark); other CSS uses those `--app-*` and `--group-*` variables or Radix ones such as `var(--accent-9)`. Slide output black and white are the exception.
- Radix theme choices are in `shared/theme.ts`. Dark is the default; the light mode choice is saved in `localStorage` by `shared/themeStore.ts`. Check new UI in both.
- The build's Content Security Policy blocks injected `<style>` tags. Radix overlays (Dialog, Select, Dropdown) inject them to lock scrolling, so test those in a built app and adjust the policy in `electron.vite.config.ts` when first adding one.
- Animate with Motion (`motion/react`). Shared animation settings go in `src/renderer/src/shared/`. `App.tsx` sets `reducedMotion="user"`; keep it.

## Rules

- Keep it simple. No abstraction or dependency before it is needed.
- Separate data access, business logic and UI. The renderer reaches data only through IPC.
- Keep `contextIsolation` and `sandbox` on. Never expose `ipcRenderer` itself to the renderer.
- Validate anything from outside the code (environment, IPC arguments, files).
- Use the pino logger, not `console`. `core/errorLog.ts` already records uncaught errors, crashes and anything a window logs as an error to `logs/error.log`; do not add per-window error reporting.
- Icons are Typicons (`typcn typcn-*`), the font is Poppins. Bundle assets; load nothing from a CDN.
- Name strings and numbers used in logic as constants.
- Use parameterized SQL (`?`). Name columns; no `SELECT *`.
- Schema changes go in versioned migrations with a rollback. No foreign keys, cascades or triggers.
- Do not commit unless asked. The user writes commit messages.

## TDD

Write the test before the code, for every feature and bug fix.

1. **Red:** write one small test for the next behaviour. Run it and see it fail for the expected reason.
2. **Green:** write the least code that makes it pass.
3. **Refactor:** tidy the code while all tests stay green.

- Tests live in `tests/` as `*.spec.ts` and run with Playwright.
- Logic with no Electron dependency: import it and test it directly, as in `tests/settings.spec.ts`.
- Screens and IPC: launch the app, as in `tests/app.spec.ts`. Give each test its own `--user-data-dir`.
- `npm test` builds before testing, so app tests never run against old output. For a quick logic test: `npx playwright test tests/settings.spec.ts`.
- Do not weaken or delete a test to make it pass.

## Done means

1. A new or changed test that failed before the code and passes after it.
2. `npm run typecheck` passes.
3. `npm test` passes.
