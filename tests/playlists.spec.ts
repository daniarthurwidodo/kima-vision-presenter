import { expect, test } from '@playwright/test'
import type { DatabaseSync } from 'node:sqlite'
import {
  addPlaylistItem,
  createPlaylist,
  getPlaylists,
  movePlaylistItem,
  removePlaylist,
  removePlaylistItem
} from '../src/main/modules/playlists/playlist.service'
import { createPresentation, removePresentation } from '../src/main/modules/presentations/presentation.service'
import { openTestDatabase } from './support/database'

let database: DatabaseSync

test.beforeEach(() => {
  database = openTestDatabase()
  for (const title of ['A', 'B', 'C']) createPresentation(database, { title })
  createPlaylist(database, { name: 'Sunday' })
})

test.afterEach(() => database.close())

const titles = () => getPlaylists(database)[0].items.map((item) => item.title)

test('adds, moves and removes items', () => {
  for (const id of [1, 2, 3]) addPlaylistItem(database, 1, id)
  expect(titles()).toEqual(['A', 'B', 'C'])
  movePlaylistItem(database, 3, 'up')
  expect(titles()).toEqual(['A', 'C', 'B'])
  movePlaylistItem(database, 1, 'up')
  expect(titles()).toEqual(['A', 'C', 'B'])
  removePlaylistItem(database, 1)
  expect(titles()).toEqual(['C', 'B'])
  removePresentation(database, 3)
  expect(titles()).toEqual(['B'])
})

test('refuses bad input', () => {
  expect(() => createPlaylist(database, { name: ' ' })).toThrow(/Invalid playlist/)
  expect(() => addPlaylistItem(database, 9, 1)).toThrow(/not found/)
  expect(() => addPlaylistItem(database, 1, 9)).toThrow(/not found/)
  expect(() => movePlaylistItem(database, 1, 'sideways')).toThrow(/Invalid/)
  removePlaylist(database, 1)
  expect(getPlaylists(database)).toEqual([])
})
