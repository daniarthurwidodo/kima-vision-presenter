import { _electron, expect, test, type Page } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getMainWindow } from './support/getMainWindow'

const DARK = /(^| )dark( |$)/
const LIGHT = /(^| )light( |$)/

let userDataDir: string

test.beforeEach(async () => {
  userDataDir = await mkdtemp(join(tmpdir(), 'kima-test-'))
})

test.afterEach(() => rm(userDataDir, { recursive: true, force: true }))

async function runApp(steps: (window: Page) => Promise<void>) {
  const electronApp = await _electron.launch({ args: ['.', `--user-data-dir=${userDataDir}`] })
  try {
    await steps(await getMainWindow(electronApp))
  } finally {
    await electronApp.close()
  }
}

test('starts light, switches to dark and remembers it', async () => {
  await runApp(async (window) => {
    await expect(window.locator('.radix-themes')).toHaveClass(LIGHT)
    await window.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(window.locator('.radix-themes')).toHaveClass(DARK)
    await expect(window.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  })
  await runApp(async (window) => {
    await expect(window.locator('.radix-themes')).toHaveClass(DARK)
  })
})

test('falls back to light when the saved theme is not valid', async () => {
  for (const saved of ['{"state":{"appearance":"purple"}}', 'not json']) {
    await runApp(async (window) => {
      await window.evaluate((value) => localStorage.setItem('kima-theme', value), saved)
    })
    await runApp(async (window) => {
      await expect(window.locator('.radix-themes')).toHaveClass(LIGHT)
    })
  }
})
