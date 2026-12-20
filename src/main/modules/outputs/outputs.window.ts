import { BrowserWindow } from 'electron'
import { ROUTES } from '../../../shared/routes'
import { createWindowOptions, loadApp, secureWindow } from '../../core/window'
import type { OutputDisplay } from './outputs.service'

const WINDOWED_SIZE = { width: 640, height: 360 }

// Bottom right of the operator's own screen, clear of most controls.
function cornerOf({ workArea, bounds }: OutputDisplay) {
  const area = workArea ?? bounds
  return { x: area.x + area.width - WINDOWED_SIZE.width, y: area.y + area.height - WINDOWED_SIZE.height }
}

function outputOptions(display: OutputDisplay, isFullscreen: boolean) {
  const options = { ...createWindowOptions(), backgroundColor: '#000000', show: false }
  if (!isFullscreen) return { ...options, ...WINDOWED_SIZE, ...cornerOf(display) }
  // A borderless window over the whole display: instant, and no separate macOS Space.
  return { ...options, ...display.bounds, frame: false, hasShadow: false, enableLargerThanScreen: true }
}

export function openOutputWindow(
  display: OutputDisplay,
  isFullscreen: boolean,
  { rendererUrl, onFailure }: { rendererUrl?: string; onFailure: (window: BrowserWindow, error: unknown) => void }
): BrowserWindow {
  const window = new BrowserWindow(outputOptions(display, isFullscreen))
  secureWindow(window)
  if (isFullscreen) window.setAlwaysOnTop(true, 'screen-saver')
  // Shown without focus, so the operator's keyboard shortcuts keep working.
  window.once('ready-to-show', () => window.showInactive())
  window.webContents.on('render-process-gone', (_event, details) => onFailure(window, details.reason))
  loadApp(window, { rendererUrl, route: ROUTES.output }).catch((error) => onFailure(window, error))
  return window
}
