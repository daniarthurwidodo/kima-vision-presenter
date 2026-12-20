import { expect, test } from '@playwright/test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { addMedia, addMediaFiles, getMediaList, removeMedia } from '../src/main/modules/media/media.service'
import { parseRange } from '../src/main/modules/media/media.range'
import { openTestDatabase } from './support/database'

test('adds images and videos, and refuses other files', () => {
  const database = openTestDatabase()
  const folder = mkdtempSync(join(tmpdir(), 'kima-media-'))
  for (const file of ['a.PNG', 'b.mp4', 'c.txt']) writeFileSync(join(folder, file), 'x')

  expect(addMedia(database, join(folder, 'a.PNG'))).toEqual({
    id: 1,
    name: 'a.PNG',
    kind: 'image',
    url: 'kima-media://item/1'
  })
  expect(addMedia(database, join(folder, 'b.mp4')).kind).toBe('video')
  for (const bad of [join(folder, 'c.txt'), join(folder, 'gone.png'), 'relative.png', 7]) {
    expect(() => addMedia(database, bad)).toThrow()
  }
  removeMedia(database, 1)
  expect(getMediaList(database).map((media) => media.name)).toEqual(['b.mp4'])

  database.close()
  rmSync(folder, { recursive: true, force: true })
})

test('adds nothing when one of several files is refused', () => {
  const database = openTestDatabase()
  const folder = mkdtempSync(join(tmpdir(), 'kima-media-'))
  writeFileSync(join(folder, 'a.png'), 'x')

  expect(() => addMediaFiles(database, [join(folder, 'a.png'), join(folder, 'gone.png')])).toThrow(/missing/)
  expect(getMediaList(database)).toEqual([])

  database.close()
  rmSync(folder, { recursive: true, force: true })
})

test('reads byte range requests', () => {
  expect(parseRange(null, 100)).toBeNull()
  expect(parseRange('bytes=10-19', 100)).toEqual({ start: 10, end: 19 })
  expect(parseRange('bytes=90-', 100)).toEqual({ start: 90, end: 99 })
  expect(parseRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 })
  expect(parseRange('bytes=0-500', 100)).toEqual({ start: 0, end: 99 })
  for (const bad of ['bytes=100-', 'bytes=5-1', 'items=1-2', 'bytes=-']) expect(parseRange(bad, 100)).toBeNull()
})
