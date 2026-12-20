import { openDatabase } from '../../src/main/core/database'
import { migrate } from '../../src/main/core/migrate'
import { MIGRATIONS } from '../../src/main/migrations'

export function openTestDatabase() {
  const database = openDatabase(':memory:')
  migrate(database, MIGRATIONS)
  return database
}
