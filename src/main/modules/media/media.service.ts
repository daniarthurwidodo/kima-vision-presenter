import { existsSync } from 'node:fs'
import { basename } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'
import type { Media } from '../../../shared/api'
import { parseId } from '../../core/id'
import { inTransaction } from '../../core/transaction'
import { getMediaType, parseMediaPath } from './media.model'
import { insertMedia, markMediaDeleted, selectMediaFile, selectMediaList } from './media.repository'

const notFound = (id: number) => new Error(`Media ${id} not found`)

export function addMedia(database: DatabaseSync, path: unknown): Media {
  const filePath = parseMediaPath(path)
  if (!existsSync(filePath)) throw new Error(`Media file is missing: ${basename(filePath)}`)
  return insertMedia(database, { name: basename(filePath), kind: getMediaType(filePath).kind, filePath })
}

export function addMediaFiles(database: DatabaseSync, paths: string[]): Media[] {
  const added: Media[] = []
  inTransaction(database, () => paths.forEach((path) => added.push(addMedia(database, path))))
  return added
}

export function getMediaList(database: DatabaseSync): Media[] {
  return selectMediaList(database)
}

export function findMediaFile(database: DatabaseSync, id: unknown): { media: Media; filePath: string } {
  const mediaId = parseId(id, 'media')
  const found = selectMediaFile(database, mediaId)
  if (!found) throw notFound(mediaId)
  if (!existsSync(found.filePath)) throw new Error(`Media file is missing: ${found.media.name}`)
  return found
}

export function removeMedia(database: DatabaseSync, id: unknown): void {
  const mediaId = parseId(id, 'media')
  if (!markMediaDeleted(database, mediaId)) throw notFound(mediaId)
}
