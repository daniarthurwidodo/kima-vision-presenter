import { expect, test, type Page } from '@playwright/test'
import { createProfile, removeProfile, runApp } from './support/app'
import { addPresentation } from './support/presentations'

const SONG = 'Verse 1\nAmazing grace\n\nHow sweet\n\nChorus\nMy chains are gone'

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

const slide = (window: Page, number: number) => window.getByRole('button', { name: `Slide ${number}`, exact: true })
const preview = (window: Page) => window.getByRole('region', { name: 'Live preview' })

test('creates slides from text, groups them and keeps them', async () => {
  await runApp(profile, async ({ window, errors }) => {
    await addPresentation(window, 'Grace', SONG)
    const grid = window.getByRole('region', { name: 'Slides' })
    await expect(grid.getByRole('button', { name: /^Slide \d+$/ })).toHaveCount(3)
    await expect(slide(window, 1)).toContainText('Verse 1')
    await expect(slide(window, 3)).toContainText('My chains are gone')
    await expect(grid.locator('.slide-canvas p').last()).toHaveText('My chains are gone')
    expect(errors).toEqual([])
  })
  await runApp(profile, async ({ window }) => {
    await window.getByRole('button', { name: 'Grace', exact: true }).click()
    await expect(slide(window, 1)).toContainText('Amazing grace')
  })
})

test('shows a message for a bad title and saves nothing', async () => {
  await runApp(profile, async ({ window }) => {
    await window.getByRole('button', { name: 'Add presentation' }).click()
    await expect(window.getByRole('alert')).toContainText('title')
    await addPresentation(window, 'x'.repeat(201))
    await expect(window.getByRole('alert')).toContainText('200')
    await expect(window.getByRole('region', { name: 'Library' }).getByRole('listitem')).toHaveCount(0)
  })
})

test('takes slides live, steps with arrows and clears', async () => {
  await runApp(profile, async ({ window, errors }) => {
    await addPresentation(window, 'Grace', SONG)
    await slide(window, 1).click()
    await expect(preview(window)).toContainText('Amazing grace')
    await expect(slide(window, 1)).toHaveAttribute('aria-pressed', 'true')

    await window.keyboard.press('ArrowLeft')
    await window.keyboard.press('ArrowRight')
    await expect(preview(window)).toContainText('How sweet')
    await window.keyboard.press('ArrowRight')
    await window.keyboard.press('ArrowRight')
    await expect(preview(window)).toContainText('My chains are gone')

    await window.getByRole('textbox', { name: 'New presentation title' }).press('ArrowLeft')
    await expect(slide(window, 3)).toHaveAttribute('aria-pressed', 'true')

    await window.keyboard.press('F2')
    await expect(preview(window)).not.toContainText('My chains are gone')
    await slide(window, 1).click()
    await window.getByRole('button', { name: 'Clear all' }).click()
    await expect(preview(window)).not.toContainText('Amazing grace')
    expect(errors).toEqual([])
  })
})

test('fits the window without page scrolling and deletes only after confirming', async () => {
  await runApp(profile, async ({ window }) => {
    for (const name of ['Library', 'Playlists', 'Slides', 'Live preview', 'Outputs', 'Backgrounds']) {
      await expect(window.getByRole('region', { name })).toBeInViewport()
    }
    const overflow = await window.evaluate(() => document.documentElement.scrollHeight - globalThis.innerHeight)
    expect(overflow).toBeLessThanOrEqual(0)

    await addPresentation(window, 'Temporary')
    await window.getByRole('button', { name: 'Edit text' }).click()
    await window.getByRole('button', { name: 'Delete presentation' }).click()
    await window.getByRole('button', { name: 'Confirm delete' }).click()
    await expect(window.getByRole('button', { name: 'Temporary', exact: true })).toHaveCount(0)

    await window.evaluate(() => (location.hash = '#/nowhere'))
    await expect.poll(() => window.url()).toMatch(/index\.html#\/$/)
  })
})

test('builds a playlist and keeps its order', async () => {
  const items = (window: Page) =>
    window.getByRole('region', { name: 'Playlists' }).locator('.playlist-item-title')

  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'First')
    await window.getByRole('textbox', { name: 'New playlist name' }).fill('Sunday')
    await window.getByRole('button', { name: 'Add playlist' }).click()
    await window.getByRole('button', { name: 'Add selected presentation' }).click()
    await addPresentation(window, 'Second')
    await window.getByRole('button', { name: 'Add selected presentation' }).click()
    await expect(items(window)).toHaveText(['First', 'Second'])
    await window.getByRole('button', { name: 'Move Second up' }).click()
    await expect(items(window)).toHaveText(['Second', 'First'])
  })
  await runApp(profile, async ({ window }) => {
    await window.getByRole('button', { name: 'Sunday', exact: true }).click()
    await expect(items(window)).toHaveText(['Second', 'First'])
    await window.getByRole('button', { name: 'Remove Second' }).click()
    await window.getByRole('button', { name: 'Confirm removing Second' }).click()
    await expect(items(window)).toHaveText(['First'])
  })
})
