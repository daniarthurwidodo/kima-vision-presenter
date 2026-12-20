import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createProfile, removeProfile, runApp } from './support/app'

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

const readLog = () => readFile(join(profile, 'logs', 'error.log'), 'utf8')

test('records errors from the window and from the main process', async () => {
  await runApp(profile, async ({ electronApp, window }) => {
    await window.evaluate(() => {
      setTimeout(() => {
        throw new Error('boom-in-window')
      })
      void Promise.reject(new Error('boom-window-promise'))
    })
    await electronApp.evaluate(() => {
      void Promise.reject(new Error('boom-main-promise'))
    })
    for (const message of ['boom-in-window', 'boom-window-promise', 'boom-main-promise']) {
      await expect.poll(readLog).toContain(message)
    }

    await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.forcefullyCrashRenderer())
    await expect.poll(readLog).toContain('window process ended')
  })
})
