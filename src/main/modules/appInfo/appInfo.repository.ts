import type { DatabaseSync } from 'node:sqlite'

export function findSqliteVersion(database: DatabaseSync): string {
  const row = database.prepare('SELECT sqlite_version() AS version').get()
  if (typeof row?.version !== 'string') throw new Error('SQLite returned no version')
  return row.version
}
