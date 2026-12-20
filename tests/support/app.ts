import { _electron, type ElectronApplication, type Page } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getMainWindow } from './getMainWindow'

export const createProfile = () => mkdtemp(join(tmpdir(), 'kima-test-'))
export const removeProfile = (folder: string) => rm(folder, { recursive: true, force: true })

export interface RunningApp {
  electronApp: ElectronApplication
  window: Page
  errors: string[]
}

// Collects console errors from every window, which includes policy violations.
function watchErrors(electronApp: ElectronApplication, errors: string[]): void {
  const watch = (page: Page) => {
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
    page.on('pageerror', (error) => errors.push(String(error)))
  }
  electronApp.windows().forEach(watch)
  electronApp.on('window', watch)
}

export async function runApp(userDataDir: string, steps: (app: RunningApp) => Promise<void>): Promise<void> {
  const electronApp = await _electron.launch({ args: ['.', `--user-data-dir=${userDataDir}`] })
  const errors: string[] = []
  watchErrors(electronApp, errors)
  try {
    await steps({ electronApp, window: await getMainWindow(electronApp), errors })
  } finally {
    await electronApp.close()
  }
}
