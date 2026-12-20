import { _electron, expect, test } from '@playwright/test'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { getMainWindow } from './support/getMainWindow'

test('app opens, reads SQLite and creates its files', async () => {
  const userDataDir = await mkdtemp(join(tmpdir(), 'kima-test-'))
  const electronApp = await _electron.launch({ args: ['.', `--user-data-dir=${userDataDir}`] })
  let isClosed = false
  try {
    const window = await getMainWindow(electronApp)
    await expect(window.getByRole('heading', { name: 'Kima Vision Presenter' })).toBeVisible()
    await expect(window.getByText(/Electron \d+\..*SQLite \d+\./)).toBeVisible()
    for (const animated of [window.locator('header'), window.getByText(/Electron \d+/)]) {
      await expect(animated).toHaveAttribute('style', /opacity: 1/)
    }
    await expect(window.locator('.radix-themes')).toHaveAttribute('data-accent-color', 'indigo')
    await expect(window.getByRole('heading', { level: 1 })).toHaveCSS('font-family', /Poppins/)
    const loadedFonts = await window.evaluate(async () => {
      await document.fonts.ready
      return [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family)
    })
    expect(loadedFonts.join()).toContain('Poppins')
    expect(loadedFonts.join()).toContain('typicons')
    expect(existsSync(join(userDataDir, 'app.db'))).toBe(true)
    expect(existsSync(join(userDataDir, 'logs', 'error.log'))).toBe(true)
    await electronApp.close()
    isClosed = true
    const database = new DatabaseSync(join(userDataDir, 'app.db'))
    expect(database.prepare('SELECT COUNT(*) AS total FROM presentations').get()?.total).toBe(0)
    database.close()
  } finally {
    if (!isClosed) await electronApp.close()
    await rm(userDataDir, { recursive: true, force: true })
  }
})
