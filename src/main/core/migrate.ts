import type { DatabaseSync } from 'node:sqlite'

export interface Migration {
  version: number
  up: string
  down: string
}

function readVersion(database: DatabaseSync): number {
  return Number(database.prepare('PRAGMA user_version').get()?.user_version)
}

function applyStep(database: DatabaseSync, sql: string, newVersion: number): void {
  if (!Number.isInteger(newVersion)) throw new Error(`Invalid migration version: ${newVersion}`)
  database.exec('BEGIN')
  try {
    database.exec(sql)
    // PRAGMA does not accept bound parameters; the value is a checked integer.
    database.exec(`PRAGMA user_version = ${newVersion}`)
    database.exec('COMMIT')
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}

// Migrations are listed in order, with versions 1, 2, 3 and so on.
export function migrate(database: DatabaseSync, migrations: Migration[], target = migrations.length): void {
  const current = readVersion(database)
  if (current > migrations.length) throw new Error(`Database version ${current} is newer than this app`)

  const pending = migrations.filter(({ version }) => version > current && version <= target)
  for (const { up, version } of pending) applyStep(database, up, version)

  const undone = migrations.filter(({ version }) => version <= current && version > target).reverse()
  for (const { down, version } of undone) applyStep(database, down, version - 1)
}
