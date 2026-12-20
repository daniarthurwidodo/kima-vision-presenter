import { expect, test } from '@playwright/test'
import type { DatabaseSync } from 'node:sqlite'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createLiveService } from '../src/main/modules/live/live.service'
import { addMedia } from '../src/main/modules/media/media.service'
import { createPresentation } from '../src/main/modules/presentations/presentation.service'
import { openTestDatabase } from './support/database'

let database: DatabaseSync
let folder: string

test.beforeEach(() => {
  database = openTestDatabase()
  folder = mkdtempSync(join(tmpdir(), 'kima-live-'))
  createPresentation(database, { title: 'Song', body: 'first\n\nsecond' })
  writeFileSync(join(folder, 'sky.png'), 'x')
  addMedia(database, join(folder, 'sky.png'))
})

test.afterEach(() => {
  database.close()
  rmSync(folder, { recursive: true, force: true })
})

test('text and background are separate layers', () => {
  const live = createLiveService(database)
  live.showBackground(1)
  live.showSlide(1, 0)
  live.showSlide(1, 1)
  expect(live.getState().text).toEqual({ presentationId: 1, slideIndex: 1, content: 'second', next: '' })
  live.showSlide(1, 0)
  expect(live.getState().text?.next).toBe('second')
  live.showSlide(1, 1)
  expect(live.getState().background).toMatchObject({ mediaId: 1, kind: 'image' })

  live.clear('text')
  expect(live.getState()).toMatchObject({ text: null, background: { mediaId: 1 } })
  live.showSlide(1, 0)
  live.clear('background')
  expect(live.getState()).toMatchObject({ background: null, text: { content: 'first' } })
  live.showBackground(1)
  live.clear('all')
  expect(live.getState()).toEqual({ text: null, background: null })
})

test('tells listeners about each change', () => {
  const live = createLiveService(database)
  const seen: (string | undefined)[] = []
  live.onChange((state) => seen.push(state.text?.content))
  live.showSlide(1, 0)
  live.clear('all')
  expect(seen).toEqual(['first', undefined])
})

test('refuses bad requests and keeps what is live', () => {
  const live = createLiveService(database)
  live.showBackground(1)
  for (const slideIndex of [-1, 2, 0.5, '0']) expect(() => live.showSlide(1, slideIndex)).toThrow()
  expect(() => live.clear('audio')).toThrow(/Invalid layer/)
  expect(() => live.showBackground(9)).toThrow(/not found/)
  rmSync(join(folder, 'sky.png'))
  expect(() => live.showBackground(1)).toThrow(/file is missing/)
  expect(live.getState().background).toMatchObject({ mediaId: 1 })
})
