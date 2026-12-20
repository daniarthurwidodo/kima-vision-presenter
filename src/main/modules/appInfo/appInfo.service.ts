import type { DatabaseSync } from 'node:sqlite'
import type { AppInfo } from '../../../shared/api'
import { findSqliteVersion } from './appInfo.repository'

export function getAppInfo(database: DatabaseSync, electronVersion: string): AppInfo {
  if (!electronVersion) throw new Error('Electron version is required')
  return { electron: electronVersion, sqlite: findSqliteVersion(database) }
}
