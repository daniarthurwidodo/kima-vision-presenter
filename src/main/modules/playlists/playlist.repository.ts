import type { DatabaseSync } from 'node:sqlite'
import type { PlaylistItem } from '../../../shared/api'

const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"

export function insertPlaylist(database: DatabaseSync, name: string): number {
  const row = database.prepare('INSERT INTO playlists (name) VALUES (?) RETURNING id').get(name)
  return Number(row?.id)
}

export function selectPlaylists(database: DatabaseSync): { id: number; name: string }[] {
  const sql = 'SELECT id, name FROM playlists WHERE deleted_at IS NULL ORDER BY id'
  return database
    .prepare(sql)
    .all()
    .map((row) => ({ id: Number(row.id), name: String(row.name) }))
}

export function selectItems(database: DatabaseSync, playlistId: number): PlaylistItem[] {
  const sql = `SELECT i.id, i.presentation_id, p.title FROM playlist_items i
    JOIN presentations p ON p.id = i.presentation_id AND p.deleted_at IS NULL
    WHERE i.playlist_id = ? AND i.deleted_at IS NULL ORDER BY i.position, i.id`
  return database
    .prepare(sql)
    .all(playlistId)
    .map((row) => ({ id: Number(row.id), presentationId: Number(row.presentation_id), title: String(row.title) }))
}

export function selectItemPlaylistId(database: DatabaseSync, itemId: number): number | undefined {
  const sql = 'SELECT playlist_id FROM playlist_items WHERE id = ? AND deleted_at IS NULL'
  const row = database.prepare(sql).get(itemId)
  return row && Number(row.playlist_id)
}

export function insertItem(database: DatabaseSync, playlistId: number, presentationId: number): void {
  const sql = `INSERT INTO playlist_items (playlist_id, presentation_id, position)
    SELECT ?, ?, COALESCE(MAX(position), 0) + 1 FROM playlist_items WHERE playlist_id = ?`
  database.prepare(sql).run(playlistId, presentationId, playlistId)
}

export function updateItemPosition(database: DatabaseSync, itemId: number, position: number): void {
  const sql = `UPDATE playlist_items SET position = ?, updated_at = ${NOW} WHERE id = ?`
  database.prepare(sql).run(position, itemId)
}

export function markItemDeleted(database: DatabaseSync, itemId: number): void {
  const sql = `UPDATE playlist_items SET deleted_at = ${NOW}, updated_at = ${NOW} WHERE id = ?`
  database.prepare(sql).run(itemId)
}

export function markPlaylistDeleted(database: DatabaseSync, id: number): boolean {
  const sql = `UPDATE playlists SET deleted_at = ${NOW}, updated_at = ${NOW} WHERE id = ? AND deleted_at IS NULL`
  return Number(database.prepare(sql).run(id).changes) > 0
}
