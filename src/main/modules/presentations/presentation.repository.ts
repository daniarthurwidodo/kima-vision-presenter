import type { DatabaseSync } from 'node:sqlite'
import type { Presentation, PresentationInput } from '../../../shared/api'
import { toPresentation } from './presentation.model'

const COLUMNS = 'id, title, body, created_at, updated_at'
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')"

export function insertPresentation(database: DatabaseSync, { title, body }: PresentationInput): Presentation {
  const sql = `INSERT INTO presentations (title, body) VALUES (?, ?) RETURNING ${COLUMNS}`
  const row = database.prepare(sql).get(title, body)
  if (!row) throw new Error('Presentation was not saved')
  return toPresentation(row)
}

export function selectPresentations(database: DatabaseSync): Presentation[] {
  const sql = `SELECT ${COLUMNS} FROM presentations WHERE deleted_at IS NULL ORDER BY id`
  return database.prepare(sql).all().map(toPresentation)
}

export function selectPresentation(database: DatabaseSync, id: number): Presentation | undefined {
  const sql = `SELECT ${COLUMNS} FROM presentations WHERE id = ? AND deleted_at IS NULL`
  const row = database.prepare(sql).get(id)
  return row && toPresentation(row)
}

export function updatePresentationRow(
  database: DatabaseSync,
  id: number,
  { title, body }: PresentationInput
): Presentation | undefined {
  const sql = `UPDATE presentations SET title = ?, body = ?, updated_at = ${NOW}
    WHERE id = ? AND deleted_at IS NULL RETURNING ${COLUMNS}`
  const row = database.prepare(sql).get(title, body, id)
  return row && toPresentation(row)
}

export function markPresentationDeleted(database: DatabaseSync, id: number): boolean {
  const sql = `UPDATE presentations SET deleted_at = ${NOW}, updated_at = ${NOW}
    WHERE id = ? AND deleted_at IS NULL`
  return Number(database.prepare(sql).run(id).changes) > 0
}
