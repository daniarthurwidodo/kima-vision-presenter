import { app, BrowserWindow, dialog } from 'electron'
import { join } from 'node:path'
import { openDatabase } from './core/database'
import { createLogger } from './core/logger'
import { migrate } from './core/migrate'
import { loadSettings } from './core/settings'
import { createWindow } from './core/window'
import { MIGRATIONS } from './migrations'
import { registerAppInfoIpc } from './modules/appInfo/appInfo.ipc'

const MAC_PLATFORM = 'darwin'
const DATABASE_FILE = 'app.db'
const LOG_FILE = join('logs', 'app.log')

const settings = loadSettings(process.env)
const logger = createLogger(join(app.getPath('userData'), LOG_FILE), settings.LOG_LEVEL)

process.on('uncaughtExceptionMonitor', (error) => logger.fatal({ err: error }, 'uncaught exception'))

async function reopenWindow(): Promise<void> {
  if (BrowserWindow.getAllWindows().length > 0) return
  try {
    await createWindow(settings.ELECTRON_RENDERER_URL)
  } catch (error) {
    logger.error({ err: error }, 'failed to reopen window')
  }
}

async function start(): Promise<void> {
  try {
    await app.whenReady()
    const database = openDatabase(join(app.getPath('userData'), DATABASE_FILE))
    app.on('will-quit', () => database.close())
    migrate(database, MIGRATIONS)
    registerAppInfoIpc(database)
    await createWindow(settings.ELECTRON_RENDERER_URL)
    app.on('activate', reopenWindow)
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
