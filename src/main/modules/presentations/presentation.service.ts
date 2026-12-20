import type { DatabaseSync } from 'node:sqlite'
import type { Presentation } from '../../../shared/api'
import { parseId } from '../../core/id'
import { parsePresentationInput, parsePresentationUpdate } from './presentation.model'
import {
  insertPresentation,
  markPresentationDeleted,
  selectPresentation,
  selectPresentations,
  updatePresentationRow
} from './presentation.repository'

const notFound = (id: number) => new Error(`Presentation ${id} not found`)

export function createPresentation(database: DatabaseSync, input: unknown): Presentation {
  return insertPresentation(database, parsePresentationInput(input))
}

export function getPresentations(database: DatabaseSync): Presentation[] {
  return selectPresentations(database)
}

export function findPresentation(database: DatabaseSync, id: unknown): Presentation {
  const presentationId = parseId(id, 'presentation')
  const presentation = selectPresentation(database, presentationId)
  if (!presentation) throw notFound(presentationId)
  return presentation
}

export function updatePresentation(database: DatabaseSync, id: unknown, input: unknown): Presentation {
  const presentationId = parseId(id, 'presentation')
  const updated = updatePresentationRow(database, presentationId, parsePresentationUpdate(input))
  if (!updated) throw notFound(presentationId)
  return updated
}

export function removePresentation(database: DatabaseSync, id: unknown): void {
  const presentationId = parseId(id, 'presentation')
  if (!markPresentationDeleted(database, presentationId)) throw notFound(presentationId)
}
