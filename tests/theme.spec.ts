import { expect, test } from '@playwright/test'
import { createProfile, removeProfile, runApp } from './support/app'

const DARK = /(^| )dark( |$)/
const LIGHT = /(^| )light( |$)/

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

test('starts dark, switches to light and remembers it', async () => {
  await runApp(profile, async ({ window }) => {
    await expect(window.locator('.radix-themes')).toHaveClass(DARK)
    await window.getByRole('button', { name: 'Switch to light mode' }).click()
    await expect(window.locator('.radix-themes')).toHaveClass(LIGHT)
    await expect(window.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()
  })
  await runApp(profile, async ({ window }) => {
    await expect(window.locator('.radix-themes')).toHaveClass(LIGHT)
  })
})

test('falls back to dark when the saved theme is not valid', async () => {
  for (const saved of ['{"state":{"appearance":"purple"}}', 'not json']) {
    await runApp(profile, async ({ window }) => {
      await window.evaluate((value) => localStorage.setItem('kima-theme', value), saved)
    })
    await runApp(profile, async ({ window }) => {
      await expect(window.locator('.radix-themes')).toHaveClass(DARK)
    })
  }
})
