import { expect, test } from '@playwright/test'
import { openDatabase } from '../src/main/core/database'
import { migrate } from '../src/main/core/migrate'
import { MIGRATIONS } from '../src/main/migrations'

const migrations = [
  { version: 1, up: 'CREATE TABLE notes (id INTEGER PRIMARY KEY)', down: 'DROP TABLE notes' },
  { version: 2, up: 'CREATE TABLE tags (id INTEGER PRIMARY KEY)', down: 'DROP TABLE tags' }
]
const TABLE_NAMES = "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name"

function readState(database: ReturnType<typeof openDatabase>) {
  return {
    version: database.prepare('PRAGMA user_version').get()?.user_version,
    tables: database.prepare(TABLE_NAMES).all().map((row) => row.name)
  }
}

test('migrates up, can run again, and rolls back', () => {
  const database = openDatabase(':memory:')
  migrate(database, migrations)
  migrate(database, migrations)
  expect(readState(database)).toEqual({ version: 2, tables: ['notes', 'tags'] })
  migrate(database, migrations, 0)
  expect(readState(database)).toEqual({ version: 0, tables: [] })
  database.close()
})

test('a failing migration leaves no partial change', () => {
  const database = openDatabase(':memory:')
  const broken = [{ version: 1, up: 'CREATE TABLE half (id INTEGER); NOT SQL', down: '' }]
  expect(() => migrate(database, broken)).toThrow()
  expect(readState(database)).toEqual({ version: 0, tables: [] })
  database.close()
})

test('refuses a database newer than the app', () => {
  const database = openDatabase(':memory:')
  migrate(database, migrations)
  expect(() => migrate(database, migrations.slice(0, 1))).toThrow(/newer/)
  database.close()
})

test('the app migrations go up and back down', () => {
  const database = openDatabase(':memory:')
  migrate(database, MIGRATIONS)
  expect(readState(database).tables).toEqual(
    expect.arrayContaining(['media_items', 'playlist_items', 'playlists', 'presentations'])
  )
  migrate(database, MIGRATIONS, 0)
  expect(readState(database)).toEqual({ version: 0, tables: ['sqlite_sequence'] })
  database.close()
})
