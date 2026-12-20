import type { Migration } from '../core/migrate'

export const createMediaItems: Migration = {
  version: 3,
  up: `
    CREATE TABLE media_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      kind TEXT NOT NULL,
      file_path TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      deleted_at TEXT DEFAULT NULL
    )
  `,
  down: 'DROP TABLE media_items'
}
