import { BrowserWindow } from 'electron'
import { setTimeout as delay } from 'node:timers/promises'
import { loadPage } from './window'

const SPLASH_SIZE = { width: 360, height: 240 }
// Startup takes a fraction of a second; without a minimum the splash only flickers.
const MIN_VISIBLE_MS = 1200

export interface SplashStep {
  percent: number
  label: string
}

export interface Splash {
  report: (step: SplashStep) => Promise<void>
  finish: (step: SplashStep) => Promise<void>
  close: () => void
}

export async function showSplash(rendererUrl?: string): Promise<Splash> {
  const window = new BrowserWindow({ ...SPLASH_SIZE, frame: false, resizable: false })
  await loadPage(window, 'splash.html', { rendererUrl })
  const shownAt = Date.now()

  async function report({ percent, label }: SplashStep): Promise<void> {
    await window.webContents.executeJavaScript(
      `document.querySelector('progress').value = ${Number(percent)};
       document.querySelector('[role="status"]').textContent = ${JSON.stringify(label)}`
    )
  }

  async function finish(step: SplashStep): Promise<void> {
    await report(step)
    await delay(Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt)))
  }

  return { report, finish, close: () => window.destroy() }
}
