import type { Migration } from '../core/migrate'

export const createPlaylists: Migration = {
  version: 4,
  up: `
    CREATE TABLE playlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      deleted_at TEXT DEFAULT NULL
    );
    -- logical FK: playlist_id -> playlists.id, presentation_id -> presentations.id (checked in the service)
    CREATE TABLE playlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      playlist_id INTEGER NOT NULL,
      presentation_id INTEGER NOT NULL,
      position INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      deleted_at TEXT DEFAULT NULL
    );
    CREATE INDEX idx_playlist_items_playlist_id ON playlist_items (playlist_id);
    CREATE INDEX idx_playlist_items_presentation_id ON playlist_items (presentation_id);
  `,
  down: 'DROP TABLE playlist_items; DROP TABLE playlists'
}
