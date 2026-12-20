import type { Migration } from '../core/migrate'

export const addPresentationBody: Migration = {
  version: 2,
  up: "ALTER TABLE presentations ADD COLUMN body TEXT NOT NULL DEFAULT ''",
  down: 'ALTER TABLE presentations DROP COLUMN body'
}
