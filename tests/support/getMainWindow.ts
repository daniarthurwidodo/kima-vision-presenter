import { expect, type ElectronApplication, type Page } from '@playwright/test'

export const isOperatorUrl = (url: string) => {
  const { pathname, hash } = new URL(url)
  return pathname.endsWith('/index.html') && hash !== '#/output'
}

export const outputWindows = (electronApp: ElectronApplication) =>
  electronApp.windows().filter((window) => window.url().endsWith('#/output'))

// Waits until the splash screen is gone and the operator window is there.
export async function getMainWindow(electronApp: ElectronApplication): Promise<Page> {
  const urls = () => electronApp.windows().map((window) => window.url())
  await expect
    .poll(() => urls().some(isOperatorUrl) && !urls().some((url) => url.includes('splash')), { timeout: 30_000 })
    .toBe(true)
  return electronApp.windows().find((window) => isOperatorUrl(window.url())) as Page
}
