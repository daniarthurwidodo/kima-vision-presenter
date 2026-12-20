import { screen, type BrowserWindow } from 'electron'
import type { Logger } from 'pino'
import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import { broadcast } from '../../core/window'
import { registerOutputsIpc } from './outputs.ipc'
import { createOutputsService, type OutputDisplay, type OutputKind, type OutputsService } from './outputs.service'
import { openOutputWindow } from './outputs.window'

interface SetupOptions {
  handle: Handle
  logger: Logger
  getOperatorWindow: () => BrowserWindow | null
  rendererUrl?: string
}

export function setupOutputs({ handle, logger, getOperatorWindow, rendererUrl }: SetupOptions) {
  const publish = () => broadcast(CHANNELS.displaysChanged, outputs.list())
  const refresh = () => {
    outputs.reconcile()
    publish()
  }
  // Destroying it unticks the display, so the operator sees that it is not showing.
  const onFailure = (window: BrowserWindow, error: unknown) => {
    logger.error({ err: error }, 'output window failed')
    if (!window.isDestroyed()) window.destroy()
  }

  function openWindow(display: OutputDisplay, kind: OutputKind) {
    const window = openOutputWindow(display, kind, { rendererUrl, onFailure })
    let isClosedByApp = false
    window.on('closed', () => {
      if (isClosedByApp) return
      outputs.forget(kind.role, display.id)
      publish()
    })
    return {
      close: () => {
        isClosedByApp = true
        window.destroy()
      }
    }
  }

  const outputs: OutputsService = createOutputsService({
    listDisplays: () => screen.getAllDisplays(),
    getOperatorDisplayId: () => {
      const bounds = getOperatorWindow()?.getBounds() ?? screen.getPrimaryDisplay().bounds
      return screen.getDisplayMatching(bounds).id
    },
    openWindow
  })

  screen.on('display-added', refresh)
  screen.on('display-metrics-changed', refresh)
  screen.on('display-removed', (_event, display) => {
    outputs.removeDisplay(display.id)
    refresh()
  })
  registerOutputsIpc(handle, outputs, publish)
  return { outputs, refresh }
}
