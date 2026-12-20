import { expect, type ElectronApplication, type Page } from '@playwright/test'

// Waits until the splash screen is gone and only the main window is left.
export async function getMainWindow(electronApp: ElectronApplication): Promise<Page> {
  await expect
    .poll(() => electronApp.windows().map((window) => window.url().split('/').pop()), { timeout: 30_000 })
    .toEqual(['index.html'])
  return electronApp.windows()[0]
}
