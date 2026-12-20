import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export function openDatabase(filePath: string): DatabaseSync {
  if (!filePath) throw new Error('database file path is required')
  mkdirSync(dirname(filePath), { recursive: true })
  const database = new DatabaseSync(filePath)
  database.exec('PRAGMA journal_mode = WAL')
  return database
}
