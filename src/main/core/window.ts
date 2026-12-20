import { BrowserWindow } from 'electron'
import { join } from 'node:path'

const WINDOW_SIZE = { width: 900, height: 600 }

// Paths are relative to the bundled main file in out/main/, not to this source file.
export async function createWindow(rendererUrl?: string): Promise<void> {
  const window = new BrowserWindow({
    ...WINDOW_SIZE,
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.cjs') }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  if (rendererUrl) return window.loadURL(rendererUrl)
  return window.loadFile(join(import.meta.dirname, '../renderer/index.html'))
}
