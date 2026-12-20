import { expect, test } from '@playwright/test'
import { openDatabase } from '../src/main/core/database'
import { getAppInfo } from '../src/main/modules/appInfo/appInfo.service'

test('app info combines the Electron version with the SQLite version', () => {
  const database = openDatabase(':memory:')
  try {
    const appInfo = getAppInfo(database, '1.2.3')
    expect(appInfo.electron).toBe('1.2.3')
    expect(appInfo.sqlite).toMatch(/^\d+\.\d+\.\d+$/)
  } finally {
    database.close()
  }
})
