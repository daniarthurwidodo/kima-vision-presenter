import { expect, test } from '@playwright/test'
import type { DatabaseSync } from 'node:sqlite'
import {
  createPresentation,
  findPresentation,
  getPresentations,
  removePresentation,
  updatePresentation
} from '../src/main/modules/presentations/presentation.service'
import { openTestDatabase } from './support/database'

let database: DatabaseSync

test.beforeEach(() => {
  database = openTestDatabase()
})

test.afterEach(() => database.close())

test('creates a presentation with a trimmed title and empty text', () => {
  const created = createPresentation(database, { title: '  Quarterly review ' })
  expect(created).toMatchObject({ id: 1, title: 'Quarterly review', body: '' })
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

test('updates title and text together, or neither', () => {
  const { id } = createPresentation(database, { title: 'Draft' })
  updatePresentation(database, id, { title: 'Final', body: 'Line one\n\nLine two' })
  expect(findPresentation(database, id)).toMatchObject({ title: 'Final', body: 'Line one\n\nLine two' })
  const tooLong = { title: 'Changed', body: 'x'.repeat(20_001) }
  expect(() => updatePresentation(database, id, tooLong)).toThrow(/Invalid presentation/)
  expect(findPresentation(database, id).title).toBe('Final')
  expect(() => updatePresentation(database, id, { title: 'No text sent' })).toThrow(/body/)
})

test('removing hides a presentation but keeps the row', () => {
  const { id } = createPresentation(database, { title: 'Old' })
  removePresentation(database, id)
  expect(getPresentations(database)).toEqual([])
  expect(database.prepare('SELECT COUNT(*) AS total FROM presentations').get()?.total).toBe(1)
  expect(() => updatePresentation(database, id, { title: 'Back', body: '' })).toThrow(/not found/)
  expect(() => removePresentation(database, id)).toThrow(/not found/)
  expect(() => findPresentation(database, id)).toThrow(/not found/)
})

test('rejects an id that is not a positive whole number', () => {
  for (const id of [0, -1, 1.5, '1', undefined]) {
    expect(() => removePresentation(database, id)).toThrow(/Invalid presentation id/)
  }
})
