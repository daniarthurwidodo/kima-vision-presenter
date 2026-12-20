import type { DatabaseSync } from 'node:sqlite'
import { toPresentation, type Presentation } from './presentation.model'

const COLUMNS = 'id, title, created_at, updated_at'
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"

export function insertPresentation(database: DatabaseSync, title: string): Presentation {
  const row = database.prepare(`INSERT INTO presentations (title) VALUES (?) RETURNING ${COLUMNS}`).get(title)
  if (!row) throw new Error('Presentation was not saved')
  return toPresentation(row)
}

export function selectPresentations(database: DatabaseSync): Presentation[] {
  const sql = `SELECT ${COLUMNS} FROM presentations WHERE deleted_at IS NULL ORDER BY id`
  return database.prepare(sql).all().map(toPresentation)
}

export function updatePresentationTitle(
  database: DatabaseSync,
  { id, title }: { id: number; title: string }
): Presentation | undefined {
  const sql = `UPDATE presentations SET title = ?, updated_at = ${NOW}
    WHERE id = ? AND deleted_at IS NULL RETURNING ${COLUMNS}`
  const row = database.prepare(sql).get(title, id)
  return row && toPresentation(row)
}

export function markPresentationDeleted(database: DatabaseSync, id: number): boolean {
  const sql = `UPDATE presentations SET deleted_at = ${NOW}, updated_at = ${NOW}
    WHERE id = ? AND deleted_at IS NULL`
  return Number(database.prepare(sql).run(id).changes) > 0
}
