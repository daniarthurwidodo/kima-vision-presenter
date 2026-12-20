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

const checkbox = (window: Page, role: 'Audience' | 'Stage', name: RegExp) =>
  window.getByRole('group', { name: role }).getByRole('checkbox', { name })
const count = (electronApp: ElectronApplication, role: 'audience' | 'stage') => () =>
  outputWindows(electronApp, role).length

test('sends the slide to the audience and current, next and clock to the stage', async () => {
  await runApp(profile, async ({ electronApp, window, errors }) => {
    await fakeDisplays(electronApp, [2, 3])
    await addPresentation(window, 'Grace', 'Amazing grace\n\nHow sweet')
    await checkbox(window, 'Audience', /Fake 2/).click()
    await window.getByRole('button', { name: 'Slide 1', exact: true }).click()
    await checkbox(window, 'Stage', /Fake 3/).click()
    await expect.poll(count(electronApp, 'audience')).toBe(1)
    await expect.poll(count(electronApp, 'stage')).toBe(1)

    const [audience] = outputWindows(electronApp, 'audience')
    const [stage] = outputWindows(electronApp, 'stage')
    await expect(audience.locator('.slide-canvas p')).toHaveText('Amazing grace')
    await expect(audience.locator('body')).not.toContainText('How sweet')
    await expect(stage.getByTestId('stage-current')).toHaveText('Amazing grace')
    await expect(stage.getByTestId('stage-next')).toHaveText('How sweet')
    await expect(stage.getByRole('timer')).toHaveText(/\d{1,2}[:.]\d{2}[:.]\d{2}/)
    for (const output of [audience, stage]) await expect(output.getByRole('button')).toHaveCount(0)

    await window.keyboard.press('ArrowRight')
    await expect(audience.locator('.slide-canvas p')).toHaveText('How sweet')
    await expect(stage.getByTestId('stage-current')).toHaveText('How sweet')
    await expect(stage.getByTestId('stage-next')).toHaveText('')
    await window.keyboard.press('F2')
    await expect(stage.getByTestId('stage-current')).toHaveText('')

    await checkbox(window, 'Stage', /Fake 2/).click()
    await expect.poll(count(electronApp, 'audience')).toBe(0)
    await expect.poll(count(electronApp, 'stage')).toBe(2)
    await expect(checkbox(window, 'Audience', /Fake 2/)).not.toBeChecked()
    expect(errors).toEqual([])
  })
})

test('fits both on the operator display and follows unplugging and Escape', async () => {
  await runApp(profile, async ({ electronApp, window }) => {
    await fakeDisplays(electronApp, [2])
    await checkbox(window, 'Audience', /this screen/).click()
    await checkbox(window, 'Stage', /this screen/).click()
    await expect.poll(() => outputWindows(electronApp).length).toBe(2)
    const windows = await electronApp.evaluate(({ BrowserWindow, screen }) => {
      const area = screen.getPrimaryDisplay().workArea
      return BrowserWindow.getAllWindows()
        .filter((candidate) => /#\/(audience|stage)$/.test(candidate.webContents.getURL()))
        .map((candidate) => {
          const { x, y, width, height } = candidate.getBounds()
          const isOnScreen =
            x >= area.x && y >= area.y && x + width <= area.x + area.width && y + height <= area.y + area.height
          return { x, isOnScreen, isCovering: candidate.isAlwaysOnTop() }
        })
    })
    expect(windows.map(({ isCovering, isOnScreen }) => [isCovering, isOnScreen])).toEqual([
      [false, true],
      [false, true]
    ])
    expect(windows[0].x).not.toBe(windows[1].x)

    await checkbox(window, 'Stage', /Fake 2/).click()
    await expect.poll(count(electronApp, 'stage')).toBe(2)
    await electronApp.evaluate(({ screen }) => {
      const primary = screen.getPrimaryDisplay()
      screen.getAllDisplays = () => [primary]
      screen.emit('display-removed', {}, { id: 2 })
    })
    await expect.poll(count(electronApp, 'stage')).toBe(1)
    await expect(checkbox(window, 'Stage', /Fake 2/)).toHaveCount(0)

    // The window closes while the key is still being sent, which rejects the press. The poll below is the check.
    await outputWindows(electronApp, 'stage')[0]
      .keyboard.press('Escape')
      .catch(() => undefined)
    await expect.poll(count(electronApp, 'stage')).toBe(0)
    await expect.poll(count(electronApp, 'audience')).toBe(1)
    await expect(checkbox(window, 'Stage', /this screen/)).not.toBeChecked()
  })
})
