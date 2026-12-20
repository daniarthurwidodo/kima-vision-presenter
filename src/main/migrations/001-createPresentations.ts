import type { Migration } from '../core/migrate'

export const createPresentations: Migration = {
  version: 1,
  up: `
    CREATE TABLE presentations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      deleted_at TEXT DEFAULT NULL
    )
  `,
  down: 'DROP TABLE presentations'
}
