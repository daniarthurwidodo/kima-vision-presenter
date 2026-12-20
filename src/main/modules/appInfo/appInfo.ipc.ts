import { ipcMain } from 'electron'
import type { DatabaseSync } from 'node:sqlite'
import { APP_INFO_CHANNEL } from '../../../shared/api'
import { getAppInfo } from './appInfo.service'

export function registerAppInfoIpc(database: DatabaseSync): void {
  ipcMain.handle(APP_INFO_CHANNEL, () => getAppInfo(database, process.versions.electron))
}
