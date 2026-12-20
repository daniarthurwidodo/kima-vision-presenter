import { expect, type ElectronApplication, type Page } from '@playwright/test'

const OUTPUT_HASH = /#\/(audience|stage)$/

export const isOperatorUrl = (url: string) =>
  new URL(url).pathname.endsWith('/index.html') && !OUTPUT_HASH.test(url)

export const outputWindows = (electronApp: ElectronApplication, role?: 'audience' | 'stage') =>
  electronApp
    .windows()
    .filter((window) => (role ? window.url().endsWith(`#/${role}`) : OUTPUT_HASH.test(window.url())))

// Waits until the splash screen is gone and the operator window is there.
export async function getMainWindow(electronApp: ElectronApplication): Promise<Page> {
  const urls = () => electronApp.windows().map((window) => window.url())
  await expect
    .poll(() => urls().some(isOperatorUrl) && !urls().some((url) => url.includes('splash')), { timeout: 30_000 })
    .toBe(true)
  return electronApp.windows().find((window) => isOperatorUrl(window.url())) as Page
}
