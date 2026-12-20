import { BrowserWindow } from 'electron'
import { OUTPUT_ROLES, type OutputRole } from '../../../shared/api'
import { ROUTES } from '../../../shared/routes'
import { createWindowOptions, loadApp, secureWindow } from '../../core/window'
import type { OutputDisplay, OutputKind } from './outputs.service'

const WINDOWED_SIZE = { width: 640, height: 360 }

// Bottom of the operator's own screen: audience on the right, stage on the left, so both can be seen.
function cornerOf({ workArea, bounds }: OutputDisplay, role: OutputRole) {
  const area = workArea ?? bounds
  const x = role === OUTPUT_ROLES.stage ? area.x : area.x + area.width - WINDOWED_SIZE.width
  return { x, y: area.y + area.height - WINDOWED_SIZE.height }
}

function outputOptions(display: OutputDisplay, { role, isFullscreen }: OutputKind) {
  const options = { ...createWindowOptions(), backgroundColor: '#000000', show: false }
  if (!isFullscreen) return { ...options, ...WINDOWED_SIZE, ...cornerOf(display, role) }
  // A borderless window over the whole display: instant, and no separate macOS Space.
  return { ...options, ...display.bounds, frame: false, hasShadow: false, enableLargerThanScreen: true }
}

export function openOutputWindow(
  display: OutputDisplay,
  kind: OutputKind,
  { rendererUrl, onFailure }: { rendererUrl?: string; onFailure: (window: BrowserWindow, error: unknown) => void }
): BrowserWindow {
  const window = new BrowserWindow(outputOptions(display, kind))
  secureWindow(window)
  if (kind.isFullscreen) window.setAlwaysOnTop(true, 'screen-saver')
  // Shown without focus, so the operator's keyboard shortcuts keep working.
  window.once('ready-to-show', () => window.showInactive())
  window.webContents.on('render-process-gone', (_event, details) => onFailure(window, details.reason))
  loadApp(window, { rendererUrl, route: ROUTES[kind.role] }).catch((error) => onFailure(window, error))
  return window
}
