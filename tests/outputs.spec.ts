import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { createProfile, removeProfile, runApp } from './support/app'
import { outputWindows } from './support/getMainWindow'
import { addPresentation } from './support/presentations'

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

// Adds two pretend displays, small enough not to cover the real screen.
const fakeDisplays = (electronApp: ElectronApplication, ids: number[]) =>
  electronApp.evaluate(({ screen }, fakeIds) => {
    const primary = screen.getPrimaryDisplay()
    const fakes = fakeIds.map((id, index) => ({
      ...primary,
      id,
      label: `Fake ${id}`,
      bounds: { x: 40 + index * 340, y: 80, width: 320, height: 180 }
    }))
    screen.getAllDisplays = () => [primary, ...fakes]
    screen.emit('display-added', {}, fakes[0])
  }, ids)

const checkbox = (window: Page, name: RegExp) => window.getByRole('checkbox', { name })
const count = (electronApp: ElectronApplication) => () => outputWindows(electronApp).length

test('shows the same content on every chosen display, also when added later', async () => {
  await runApp(profile, async ({ electronApp, window, errors }) => {
    await fakeDisplays(electronApp, [2, 3])
    await addPresentation(window, 'Grace', 'Amazing grace\n\nHow sweet')
    await checkbox(window, /Fake 2/).click()
    await expect.poll(count(electronApp)).toBe(1)
    await window.getByRole('button', { name: 'Slide 1', exact: true }).click()
    await checkbox(window, /Fake 3/).click()
    await expect.poll(count(electronApp)).toBe(2)
    for (const output of outputWindows(electronApp)) {
      await expect(output.locator('.slide-canvas p')).toHaveText('Amazing grace')
      await expect(output.getByRole('button')).toHaveCount(0)
    }

    await window.keyboard.press('ArrowRight')
    for (const output of outputWindows(electronApp)) {
      await expect(output.locator('.slide-canvas p')).toHaveText('How sweet')
    }
    await checkbox(window, /Fake 2/).click()
    await expect.poll(count(electronApp)).toBe(1)
    expect(errors).toEqual([])
  })
})

test('keeps the operator display usable and follows unplugging and Escape', async () => {
  await runApp(profile, async ({ electronApp, window }) => {
    await fakeDisplays(electronApp, [2])
    await checkbox(window, /this screen/).click()
    await expect.poll(count(electronApp)).toBe(1)
    const isCovering = await electronApp.evaluate(({ BrowserWindow }) =>
      BrowserWindow.getAllWindows().some((candidate) => candidate.isAlwaysOnTop())
    )
    expect(isCovering).toBe(false)
    const isOnScreen = await electronApp.evaluate(({ BrowserWindow, screen }) => {
      const output = BrowserWindow.getAllWindows().find((window) => window.webContents.getURL().endsWith('#/output'))
      const { x, y, width, height } = output!.getBounds()
      const area = screen.getPrimaryDisplay().workArea
      return x >= area.x && y >= area.y && x + width <= area.x + area.width && y + height <= area.y + area.height
    })
    expect(isOnScreen).toBe(true)

    await checkbox(window, /Fake 2/).click()
    await expect.poll(count(electronApp)).toBe(2)
    await electronApp.evaluate(({ screen }) => {
      const primary = screen.getPrimaryDisplay()
      screen.getAllDisplays = () => [primary]
      screen.emit('display-removed', {}, { id: 2 })
    })
    await expect.poll(count(electronApp)).toBe(1)
    await expect(checkbox(window, /Fake 2/)).toHaveCount(0)

    // The window closes while the key is still being sent, which rejects the press. The poll below is the check.
    await outputWindows(electronApp)[0]
      .keyboard.press('Escape')
      .catch(() => undefined)
    await expect.poll(count(electronApp)).toBe(0)
    await expect(checkbox(window, /this screen/)).not.toBeChecked()
  })
})
