import { expect, test, type ElectronApplication, type Page } from '@playwright/test'
import { rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createProfile, removeProfile, runApp } from './support/app'
import { outputWindows } from './support/getMainWindow'
import { addPresentation } from './support/presentations'

const ONE_PIXEL_PNG =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpEGgAAAABJRU5ErkJggg=='

let profile: string

test.beforeEach(async () => {
  profile = await createProfile()
})

test.afterEach(() => removeProfile(profile))

// Records a one second clip, so no binary file has to be kept in the repository.
const recordVideo = (window: Page) =>
  window.evaluate(async () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 64, height: 36 })
    const context = canvas.getContext('2d') as CanvasRenderingContext2D
    const recorder = new MediaRecorder(canvas.captureStream(30), { mimeType: 'video/webm' })
    const chunks: Blob[] = []
    recorder.ondataavailable = (event) => chunks.push(event.data)
    const stopped = new Promise((resolve) => (recorder.onstop = resolve))
    recorder.start()
    for (let frame = 0; frame < 20; frame += 1) {
      context.fillStyle = `hsl(${frame * 18} 80% 50%)`
      context.fillRect(0, 0, 64, 36)
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    recorder.stop()
    await stopped
    const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer())
    return btoa(String.fromCharCode(...bytes))
  })

const chooseFiles = (electronApp: ElectronApplication, files: string[]) =>
  electronApp.evaluate(({ dialog }, filePaths) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths })
  }, files)

test('puts an image and a looping video behind the text', async () => {
  await runApp(profile, async ({ electronApp, window, errors }) => {
    const image = join(profile, 'sky.png')
    const video = join(profile, 'waves.webm')
    await writeFile(image, Buffer.from(ONE_PIXEL_PNG, 'base64'))
    await writeFile(video, Buffer.from(await recordVideo(window), 'base64'))
    await chooseFiles(electronApp, [image, video])
    await window.getByRole('button', { name: 'Add background' }).click()

    await addPresentation(window, 'Grace', 'Amazing grace')
    await window.getByRole('button', { name: 'Slide 1', exact: true }).click()
    const preview = window.getByRole('region', { name: 'Live preview' })
    await window.getByRole('button', { name: 'sky.png', exact: true }).click()
    await expect
      .poll(() => preview.locator('img').evaluate((element: HTMLImageElement) => element.naturalWidth))
      .toBe(1)

    await window.getByRole('group', { name: 'Audience' }).getByRole('checkbox', { name: /this screen/ }).click()
    await window.getByRole('button', { name: 'waves.webm', exact: true }).click()
    await expect(preview).toContainText('Amazing grace')
    await expect.poll(() => outputWindows(electronApp).length).toBe(1)
    const playing = outputWindows(electronApp)[0].locator('video')
    let lastTime = 0
    let hasLooped = false
    await expect
      .poll(
        async () => {
          const time = await playing.evaluate((element: HTMLVideoElement) => element.currentTime)
          hasLooped ||= time < lastTime
          lastTime = time
          return hasLooped
        },
        { timeout: 15_000, intervals: [100] }
      )
      .toBe(true)

    await window.keyboard.press('F3')
    await expect(preview.locator('video')).toHaveCount(0)
    await expect(preview).toContainText('Amazing grace')
    expect(errors).toEqual([])

    await window.getByRole('button', { name: 'sky.png', exact: true }).click()
    await window.getByRole('button', { name: 'Remove sky.png' }).click()
    await window.getByRole('button', { name: 'Confirm removing sky.png' }).click()
    await expect(window.getByRole('alert')).toContainText('live')
    await expect(window.getByRole('button', { name: 'sky.png', exact: true })).toHaveCount(1)
    await rm(video)
    await window.getByRole('button', { name: 'waves.webm', exact: true }).click()
    await expect(window.getByRole('alert')).toContainText('file is missing')
    await expect(preview.locator('img')).toHaveCount(1)
  })
})
