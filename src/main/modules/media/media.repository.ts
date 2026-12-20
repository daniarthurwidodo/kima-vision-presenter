import type { DatabaseSync } from 'node:sqlite'
import type { Media, MediaKind } from '../../../shared/api'
import { toMedia } from './media.model'

const COLUMNS = 'id, name, kind'
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"

export function insertMedia(
  database: DatabaseSync,
  { name, kind, filePath }: { name: string; kind: MediaKind; filePath: string }
): Media {
  const sql = `INSERT INTO media_items (name, kind, file_path) VALUES (?, ?, ?) RETURNING ${COLUMNS}`
  const row = database.prepare(sql).get(name, kind, filePath)
  if (!row) throw new Error('Media was not saved')
  return toMedia(row)
}

export function selectMediaList(database: DatabaseSync): Media[] {
  const sql = `SELECT ${COLUMNS} FROM media_items WHERE deleted_at IS NULL ORDER BY id`
  return database.prepare(sql).all().map(toMedia)
}

export function selectMediaFile(database: DatabaseSync, id: number): { media: Media; filePath: string } | undefined {
  const sql = `SELECT ${COLUMNS}, file_path FROM media_items WHERE id = ? AND deleted_at IS NULL`
  const row = database.prepare(sql).get(id)
  return row && { media: toMedia(row), filePath: String(row.file_path) }
}

export function markMediaDeleted(database: DatabaseSync, id: number): boolean {
  const sql = `UPDATE media_items SET deleted_at = ${NOW}, updated_at = ${NOW} WHERE id = ? AND deleted_at IS NULL`
  return Number(database.prepare(sql).run(id).changes) > 0
}
