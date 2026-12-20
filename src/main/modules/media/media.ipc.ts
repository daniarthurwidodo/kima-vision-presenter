import { dialog } from 'electron'
import type { DatabaseSync } from 'node:sqlite'
import { CHANNELS, type Media } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import { MEDIA_TYPES } from './media.model'
import { addMediaFiles, getMediaList, removeMedia } from './media.service'

const FILE_FILTERS = [
  { name: 'Images and videos', extensions: Object.keys(MEDIA_TYPES).map((extension) => extension.slice(1)) }
]

async function chooseAndAddMedia(database: DatabaseSync): Promise<Media[]> {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: FILE_FILTERS
  })
  if (canceled) return []
  return addMediaFiles(database, filePaths)
}

export function registerMediaIpc(handle: Handle, database: DatabaseSync, isLive: (id: unknown) => boolean): void {
  handle(CHANNELS.mediaList, () => getMediaList(database))
  handle(CHANNELS.mediaAdd, () => chooseAndAddMedia(database))
  handle(CHANNELS.mediaRemove, (id) => {
    if (isLive(id)) throw new Error('This background is live. Clear the background before removing it.')
    removeMedia(database, id)
  })
}
