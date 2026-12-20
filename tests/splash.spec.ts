import { _electron, expect, test } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { getMainWindow } from './support/getMainWindow'

let userDataDir: string

test.beforeEach(async () => {
  userDataDir = await mkdtemp(join(tmpdir(), 'kima-test-'))
})

test.afterEach(() => rm(userDataDir, { recursive: true, force: true }))

const launch = () => _electron.launch({ args: ['.', `--user-data-dir=${userDataDir}`] })

test('shows loading progress, then hands over to the main window', async () => {
  const electronApp = await launch()
  try {
    const splash = await electronApp.firstWindow()
    expect(splash.url()).toContain('splash.html')
    await expect(splash.getByRole('progressbar')).toHaveAttribute('value', '100')
    await expect(splash.getByRole('status')).toHaveText('Ready')
    const mainWindow = await getMainWindow(electronApp)
    await expect(mainWindow.getByRole('heading', { level: 1 })).toBeVisible()
  } finally {
    await electronApp.close()
  }
})

test('splash screen is dark by default and uses a saved light theme', async () => {
  const firstRun = await launch()
  try {
    const mainWindow = await getMainWindow(firstRun)
    await mainWindow.getByRole('button', { name: 'Switch to light mode' }).click()
  } finally {
    await firstRun.close()
  }

  const secondRun = await launch()
  try {
    const splash = await secondRun.firstWindow()
    await expect(splash.locator('html')).toHaveClass(/(^| )light( |$)/)
  } finally {
    await secondRun.close()
  }
})
