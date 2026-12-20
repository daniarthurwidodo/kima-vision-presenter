import type { DatabaseSync } from 'node:sqlite'
import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import * as service from './playlist.service'

export function registerPlaylistIpc(handle: Handle, database: DatabaseSync): void {
  handle(CHANNELS.playlistsList, () => service.getPlaylists(database))
  handle(CHANNELS.playlistsCreate, (input) => service.createPlaylist(database, input))
  handle(CHANNELS.playlistsRemove, (id) => service.removePlaylist(database, id))
  handle(CHANNELS.playlistsAddItem, (playlistId, presentationId) =>
    service.addPlaylistItem(database, playlistId, presentationId)
  )
  handle(CHANNELS.playlistsMoveItem, (itemId, direction) => service.movePlaylistItem(database, itemId, direction))
  handle(CHANNELS.playlistsRemoveItem, (itemId) => service.removePlaylistItem(database, itemId))
}
