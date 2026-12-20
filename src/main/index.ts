import { app, BrowserWindow, dialog } from 'electron'
import { join } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import { openDatabase } from './core/database'
import { recordErrors } from './core/errorLog'
import { createLogger } from './core/logger'
import { migrate } from './core/migrate'
import { loadSettings } from './core/settings'
import { showSplash, type Splash } from './core/splash'
import { createWindow } from './core/window'
import { MIGRATIONS } from './migrations'
import { registerMediaScheme } from './modules/media/media.protocol'
import { registerModules } from './registerModules'

const MAC_PLATFORM = 'darwin'
const DATABASE_FILE = 'app.db'
const LOG_FILE = join('logs', 'error.log')
const STARTUP_STEPS = {
  database: { percent: 25, label: 'Opening database' },
  migrations: { percent: 50, label: 'Updating database' },
  interface: { percent: 75, label: 'Loading interface' },
  ready: { percent: 100, label: 'Ready' }
}

const settings = loadSettings(process.env)
const logger = createLogger(join(app.getPath('userData'), LOG_FILE), settings.LOG_LEVEL)

registerMediaScheme()
let operatorWindow: BrowserWindow | null = null

recordErrors(logger)

type Outputs = ReturnType<typeof registerModules>

// Outputs never outlive the operator window: nothing could control them.
async function openOperatorWindow({ outputs, refresh }: Outputs): Promise<BrowserWindow> {
  const window = await createWindow(settings.ELECTRON_RENDERER_URL)
  operatorWindow = window
  window.on('moved', refresh)
  window.on('closed', () => {
    operatorWindow = null
    outputs.closeAll()
  })
  return window
}

async function reopenWindow(outputs: Outputs): Promise<void> {
  if (operatorWindow) return
  try {
    const window = await openOperatorWindow(outputs)
    window.show()
  } catch (error) {
    logger.error({ err: error }, 'failed to reopen window')
  }
}

async function prepareDatabase(splash: Splash): Promise<DatabaseSync> {
  await splash.report(STARTUP_STEPS.database)
  const database = openDatabase(join(app.getPath('userData'), DATABASE_FILE))
  app.on('will-quit', () => database.close())
  await splash.report(STARTUP_STEPS.migrations)
  migrate(database, MIGRATIONS)
  return database
}

async function start(): Promise<void> {
  try {
    await app.whenReady()
    const splash = await showSplash(settings.ELECTRON_RENDERER_URL)
    const database = await prepareDatabase(splash)
    await splash.report(STARTUP_STEPS.interface)
    const outputs = registerModules({
      database,
      logger,
      getOperatorWindow: () => operatorWindow,
      rendererUrl: settings.ELECTRON_RENDERER_URL
    })
    const window = await openOperatorWindow(outputs)
    await splash.finish(STARTUP_STEPS.ready)
    // Show before closing the splash, so the app never has zero windows and quits.
    window.show()
    splash.close()
    app.on('activate', () => void reopenWindow(outputs))
  } catch (error) {
    logger.fatal({ err: error }, 'failed to start')
    dialog.showErrorBox('Failed to start', String(error))
    app.exit(1)
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== MAC_PLATFORM) app.quit()
})

// Not awaited: top-level await in an ES module main process blocks the ready event.
void start()
