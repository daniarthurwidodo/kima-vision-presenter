import { expect, test } from '@playwright/test'
import type { DatabaseSync } from 'node:sqlite'
import { openDatabase } from '../src/main/core/database'
import { migrate } from '../src/main/core/migrate'
import { MIGRATIONS } from '../src/main/migrations'
import {
  createPresentation,
  getPresentations,
  removePresentation,
  renamePresentation
} from '../src/main/modules/presentations/presentation.service'

let database: DatabaseSync

test.beforeEach(() => {
  database = openDatabase(':memory:')
  migrate(database, MIGRATIONS)
})

test.afterEach(() => database.close())

test('creates a presentation with a trimmed title', () => {
  const created = createPresentation(database, { title: '  Quarterly review ' })
  expect(created).toMatchObject({ id: 1, title: 'Quarterly review' })
  expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  expect(getPresentations(database)).toEqual([created])
})

test('rejects bad input and saves nothing', () => {
  const badInputs = [undefined, {}, { title: '   ' }, { title: 'x'.repeat(201) }, { title: 5 }, { title: 'a', extra: 1 }]
  for (const input of badInputs) {
    expect(() => createPresentation(database, input)).toThrow(/Invalid presentation/)
  }
  expect(getPresentations(database)).toEqual([])
})

test('stores SQL characters as plain text', () => {
  const title = "'); DROP TABLE presentations; --"
  createPresentation(database, { title })
  expect(getPresentations(database)[0].title).toBe(title)
})

test('renames a presentation', () => {
  const { id } = createPresentation(database, { title: 'Draft' })
  expect(renamePresentation(database, id, { title: 'Final' }).title).toBe('Final')
})

test('removing hides a presentation but keeps the row', () => {
  const { id } = createPresentation(database, { title: 'Old' })
  removePresentation(database, id)
  expect(getPresentations(database)).toEqual([])
  expect(database.prepare('SELECT COUNT(*) AS total FROM presentations').get()?.total).toBe(1)
  expect(() => renamePresentation(database, id, { title: 'Back' })).toThrow(/not found/)
  expect(() => removePresentation(database, id)).toThrow(/not found/)
})

test('rejects an id that is not a positive whole number', () => {
  for (const id of [0, -1, 1.5, '1', undefined]) {
    expect(() => removePresentation(database, id)).toThrow(/Invalid presentation id/)
  }
})
