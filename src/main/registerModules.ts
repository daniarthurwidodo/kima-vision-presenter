import type { BrowserWindow } from 'electron'
import type { DatabaseSync } from 'node:sqlite'
import type { Logger } from 'pino'
import { CHANNELS } from '../shared/api'
import { createHandle } from './core/ipc'
import { broadcast } from './core/window'
import { registerAppInfoIpc } from './modules/appInfo/appInfo.ipc'
import { registerLiveIpc } from './modules/live/live.ipc'
import { createLiveService } from './modules/live/live.service'
import { registerMediaIpc } from './modules/media/media.ipc'
import { handleMediaProtocol } from './modules/media/media.protocol'
import { setupOutputs } from './modules/outputs/outputs.setup'
import { registerPlaylistIpc } from './modules/playlists/playlist.ipc'
import { registerPresentationIpc } from './modules/presentations/presentation.ipc'

interface ModuleDependencies {
  database: DatabaseSync
  logger: Logger
  getOperatorWindow: () => BrowserWindow | null
  rendererUrl?: string
}

export function registerModules({ database, logger, getOperatorWindow, rendererUrl }: ModuleDependencies) {
  const handle = createHandle(logger)
  registerAppInfoIpc(handle, database)
  registerPresentationIpc(handle, database)
  registerPlaylistIpc(handle, database)
  handleMediaProtocol(database, logger)

  const live = createLiveService(database)
  live.onChange((state) => broadcast(CHANNELS.liveChanged, state))
  registerLiveIpc(handle, live)
  registerMediaIpc(handle, database, (id) => live.getState().background?.mediaId === id)

  return setupOutputs({ handle, logger, getOperatorWindow, rendererUrl })
}
