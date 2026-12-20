import { BrowserWindow } from 'electron'
import { join } from 'node:path'

const WINDOW_SIZE = { width: 900, height: 600 }

// Paths are relative to the bundled main file in out/main/, not to this source file.
export function loadPage(window: BrowserWindow, page: string, rendererUrl?: string): Promise<void> {
  if (rendererUrl) return window.loadURL(new URL(page, `${rendererUrl}/`).href)
  return window.loadFile(join(import.meta.dirname, '../renderer', page))
}

// The window stays hidden until the caller shows it, so no half-drawn page is seen.
export async function createWindow(rendererUrl?: string): Promise<BrowserWindow> {
  const window = new BrowserWindow({
    ...WINDOW_SIZE,
    show: false,
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.cjs') }
  })
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  await loadPage(window, 'index.html', rendererUrl)
  return window
}
