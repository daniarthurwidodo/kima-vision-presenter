import { expect, test, type Page } from '@playwright/test'
import { createProfile, removeProfile, runApp } from './support/app'
import { addPresentation } from './support/presentations'

const SONG = 'Verse 1\nfirst\n\nsecond\n\nChorus\nthird'

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

const slide = (window: Page, number: number) => window.getByRole('button', { name: `Slide ${number}`, exact: true })

test('uses the operator palette', async () => {
  await runApp(profile, async ({ window }) => {
    await expect(window.locator('.operator-toolbar')).toHaveCSS('background-color', 'rgb(83, 83, 87)')
    await expect(window.locator('.operator-left')).toHaveCSS('background-color', 'rgb(70, 70, 70)')
    await expect(window.locator('.operator-center')).toHaveCSS('background-color', 'rgb(30, 30, 30)')
  })
})

test('switches between show and edit, and hides the media bin', async () => {
  await runApp(profile, async ({ window }) => {
    const edit = window.getByRole('button', { name: 'Edit text' })
    const show = window.getByRole('button', { name: 'Show', exact: true })
    const media = window.getByRole('button', { name: 'Media', exact: true })
    const bin = window.getByRole('region', { name: 'Backgrounds' })

    await expect(edit).toBeDisabled()
    await addPresentation(window, 'Song', SONG)
    await show.click()
    await expect(window.getByRole('textbox', { name: 'Slide text' })).toHaveCount(0)
    await expect(show).toHaveAttribute('aria-pressed', 'true')
    await edit.click()
    await expect(window.getByRole('textbox', { name: 'Slide text' })).toBeVisible()

    await media.click()
    await expect(bin).toBeHidden()
    await media.click()
    await expect(bin).toBeVisible()
  })
})

test('colours slides by group, labels the first of each and resizes thumbnails', async () => {
  await runApp(profile, async ({ window, errors }) => {
    await addPresentation(window, 'Song', SONG)
    await expect(slide(window, 1)).toContainText('Verse 1')
    await expect(slide(window, 2)).not.toContainText('Verse 1')
    await expect(slide(window, 2).locator('.slide-caption')).toHaveCSS('background-color', 'rgb(48, 105, 173)')
    await expect(slide(window, 3).locator('.slide-caption')).toHaveCSS('background-color', 'rgb(165, 36, 72)')

    const width = async () => (await slide(window, 1).boundingBox())?.width ?? 0
    const before = await width()
    await window.getByRole('slider', { name: 'Thumbnail size' }).fill('320')
    await expect.poll(width).toBeGreaterThan(before)
    expect(errors).toEqual([])
  })
})

test('lights the clear button of each live layer', async () => {
  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'Song', SONG)
    const clearText = window.getByRole('button', { name: 'Clear text' })
    await expect(clearText).toHaveAttribute('data-active', 'false')
    await slide(window, 1).click()
    await expect(clearText).toHaveAttribute('data-active', 'true')
    await expect(window.getByRole('button', { name: 'Clear background' })).toHaveAttribute('data-active', 'false')
    await clearText.click()
    await expect(clearText).toHaveAttribute('data-active', 'false')
  })
})

const SECTION_IDS = [
  'toolbar',
  'sidebar',
  'library',
  'playlists',
  'workspace',
  'editor',
  'slides',
  'slide-size',
  'live-panel',
  'live-preview',
  'clear-controls',
  'outputs',
  'outputs-audience',
  'outputs-stage',
  'status',
  'media-bin'
]

test('gives every section its own id', async () => {
  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'Song', SONG)
    for (const id of SECTION_IDS) await expect(window.locator(`#${id}`)).toHaveCount(1)
    await expect(window.locator(':is(header, main, aside, section, footer, fieldset):not([id])')).toHaveCount(0)
  })
})

test('resizes the media bin by dragging its top edge or with arrow keys, within limits', async () => {
  await runApp(profile, async ({ window, errors }) => {
    const bin = window.locator('#media-bin')
    const handle = window.getByRole('separator', { name: 'Resize media' })
    const height = async () => Math.round((await bin.boundingBox())?.height ?? 0)
    const dragTo = async (offset: number) => {
      const box = await handle.boundingBox()
      if (!box) throw new Error('resize handle is not visible')
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      await window.mouse.move(x, y)
      await window.mouse.down()
      await window.mouse.move(x, y + offset, { steps: 4 })
      await window.mouse.up()
    }

    const initial = await height()
    await dragTo(-60)
    await expect.poll(height).toBeGreaterThan(initial + 50)
    await handle.focus()
    const dragged = await height()
    await handle.press('ArrowDown')
    await expect.poll(height).toBe(dragged - 20)

    await dragTo(2000)
    await expect.poll(height).toBe(120)
    await dragTo(-2000)
    await expect.poll(height).toBe(await window.evaluate(() => Math.round(innerHeight / 2)))
    expect(errors).toEqual([])
  })
})
