import type { DatabaseSync } from 'node:sqlite'
import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import { getAppInfo } from './appInfo.service'

export function registerAppInfoIpc(handle: Handle, database: DatabaseSync): void {
  handle(CHANNELS.appInfo, () => getAppInfo(database, process.versions.electron))
}
