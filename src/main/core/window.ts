import { BrowserWindow, type BrowserWindowConstructorOptions } from 'electron'
import { join } from 'node:path'

const OPERATOR_SIZE = { width: 1280, height: 800, minWidth: 1024, minHeight: 640, useContentSize: true }
const APP_PAGE = 'index.html'
// On macOS the toolbar doubles as the title bar, as in the reference.
const TITLE_BAR_STYLE = process.platform === 'darwin' ? 'hiddenInset' : 'default'

// Paths are relative to the bundled main file in out/main/, not to this source file.
export function createWindowOptions(): BrowserWindowConstructorOptions {
  return { webPreferences: { preload: join(import.meta.dirname, '../preload/index.cjs') } }
}

export function secureWindow(window: BrowserWindow): void {
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
}

export function loadPage(
  window: BrowserWindow,
  page: string,
  { rendererUrl, route }: { rendererUrl?: string; route?: string } = {}
): Promise<void> {
  if (rendererUrl) return window.loadURL(new URL(route ? `${page}#${route}` : page, `${rendererUrl}/`).href)
  return window.loadFile(join(import.meta.dirname, '../renderer', page), route ? { hash: route } : undefined)
}

export const loadApp = (window: BrowserWindow, options: { rendererUrl?: string; route?: string }) =>
  loadPage(window, APP_PAGE, options)

// The window stays hidden until the caller shows it, so no half-drawn page is seen.
export async function createWindow(rendererUrl?: string): Promise<BrowserWindow> {
  const window = new BrowserWindow({ ...createWindowOptions(), ...OPERATOR_SIZE, titleBarStyle: TITLE_BAR_STYLE, show: false })
  secureWindow(window)
  await loadApp(window, { rendererUrl })
  return window
}

export function broadcast(channel: string, payload: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) window.webContents.send(channel, payload)
}
