import type { DatabaseSync } from 'node:sqlite'
import { MOVE_DIRECTIONS, type Playlist } from '../../../shared/api'
import { parseId } from '../../core/id'
import { inTransaction } from '../../core/transaction'
import { findPresentation } from '../presentations/presentation.service'
import { parseDirection, parsePlaylistInput } from './playlist.model'
import * as repository from './playlist.repository'

export function getPlaylists(database: DatabaseSync): Playlist[] {
  return repository
    .selectPlaylists(database)
    .map((playlist) => ({ ...playlist, items: repository.selectItems(database, playlist.id) }))
}

function findPlaylist(database: DatabaseSync, id: unknown): Playlist {
  const playlistId = parseId(id, 'playlist')
  const playlist = getPlaylists(database).find((candidate) => candidate.id === playlistId)
  if (!playlist) throw new Error(`Playlist ${playlistId} not found`)
  return playlist
}

export function createPlaylist(database: DatabaseSync, input: unknown): Playlist {
  const id = repository.insertPlaylist(database, parsePlaylistInput(input).name)
  return findPlaylist(database, id)
}

export function removePlaylist(database: DatabaseSync, id: unknown): void {
  const playlistId = parseId(id, 'playlist')
  if (!repository.markPlaylistDeleted(database, playlistId)) throw new Error(`Playlist ${playlistId} not found`)
}

export function addPlaylistItem(database: DatabaseSync, playlistId: unknown, presentationId: unknown): void {
  const playlist = findPlaylist(database, playlistId)
  repository.insertItem(database, playlist.id, findPresentation(database, presentationId).id)
}

function findItem(database: DatabaseSync, id: unknown) {
  const itemId = parseId(id, 'playlist item')
  const playlistId = repository.selectItemPlaylistId(database, itemId)
  if (playlistId === undefined) throw new Error(`Playlist item ${itemId} not found`)
  return { itemId, items: repository.selectItems(database, playlistId) }
}

export function movePlaylistItem(database: DatabaseSync, id: unknown, direction: unknown): void {
  const offset = parseDirection(direction) === MOVE_DIRECTIONS.up ? -1 : 1
  const { itemId, items } = findItem(database, id)
  const from = items.findIndex((item) => item.id === itemId)
  const to = from + offset
  if (from < 0 || to < 0 || to >= items.length) return

  const order = items.map((item) => item.id)
  ;[order[from], order[to]] = [order[to], order[from]]
  inTransaction(database, () => {
    order.forEach((orderedId, position) => repository.updateItemPosition(database, orderedId, position + 1))
  })
}

export function removePlaylistItem(database: DatabaseSync, id: unknown): void {
  repository.markItemDeleted(database, findItem(database, id).itemId)
}
