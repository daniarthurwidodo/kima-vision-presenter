import { expect, test, type Page } from '@playwright/test'
import { createProfile, removeProfile, runApp } from './support/app'
import { addPresentation } from './support/presentations'

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

const slide = (window: Page, number: number) => window.getByRole('button', { name: `Slide ${number}`, exact: true })
const preview = (window: Page) => window.getByRole('region', { name: 'Live preview' })
const editText = (window: Page) => window.getByRole('button', { name: 'Edit text' })
const slideText = (window: Page) => window.getByRole('textbox', { name: 'Slide text' })
const library = (window: Page, title: string) => window.getByRole('button', { name: title, exact: true })

test('keeps unsaved text, and does not delete on a double click', async () => {
  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'One', 'saved')
    await slideText(window).fill('not saved yet')
    await addPresentation(window, 'Two')
    await library(window, 'One').click()
    await expect(slideText(window)).toHaveValue('not saved yet')
    await editText(window).click()
    await editText(window).click()
    await expect(slideText(window)).toHaveValue('not saved yet')

    await window.getByRole('button', { name: 'Delete presentation' }).dblclick()
    await expect(library(window, 'One')).toBeVisible()
  })
})

test('arrow keys move focus with the live slide and ignore modified presses', async () => {
  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'One', 'first\n\nsecond\n\nthird')
    await editText(window).click()
    await slide(window, 1).click()
    await window.keyboard.press('ArrowRight')
    await expect(slide(window, 2)).toBeFocused()
    await window.keyboard.press('Enter')
    await expect(preview(window)).toContainText('second')
    await window.keyboard.press('Meta+ArrowRight')
    await window.keyboard.press('Control+ArrowRight')
    await expect(slide(window, 2)).toHaveAttribute('aria-pressed', 'true')
    await expect(slide(window, 2)).toContainText('Live')
    await expect(slide(window, 2)).toHaveAccessibleDescription(/second/)
  })
})

test('does not mark a different slide as live after an edit, and can still step', async () => {
  await runApp(profile, async ({ window }) => {
    await addPresentation(window, 'One', 'first\n\nsecond\n\nthird')
    await slide(window, 3).click()
    await slideText(window).fill('first')
    await window.getByRole('button', { name: 'Save' }).click()
    await expect(window.getByRole('region', { name: 'Slides' }).locator('[aria-pressed="true"]')).toHaveCount(0)
    await editText(window).click()
    await window.keyboard.press('ArrowRight')
    await expect(preview(window)).toContainText('first')
  })
})

test('shrinks a long slide so no line is cut off', async () => {
  await runApp(profile, async ({ window }) => {
    const lines = Array.from({ length: 14 }, (_, index) => `line number ${index + 1}`).join('\n')
    await addPresentation(window, 'Long', lines)
    await slide(window, 1).click()
    const clipped = await preview(window)
      .locator('.slide-canvas p')
      .evaluate((text) => text.scrollHeight - text.clientHeight)
    expect(clipped).toBeLessThanOrEqual(0)
  })
})
