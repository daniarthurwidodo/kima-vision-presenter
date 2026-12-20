import type { DatabaseSync } from 'node:sqlite'
import { parsePresentationId, parsePresentationInput, type Presentation } from './presentation.model'
import {
  insertPresentation,
  markPresentationDeleted,
  selectPresentations,
  updatePresentationTitle
} from './presentation.repository'

export function createPresentation(database: DatabaseSync, input: unknown): Presentation {
  return insertPresentation(database, parsePresentationInput(input).title)
}

export function getPresentations(database: DatabaseSync): Presentation[] {
  return selectPresentations(database)
}

export function renamePresentation(database: DatabaseSync, id: unknown, input: unknown): Presentation {
  const presentationId = parsePresentationId(id)
  const { title } = parsePresentationInput(input)
  const renamed = updatePresentationTitle(database, { id: presentationId, title })
  if (!renamed) throw new Error(`Presentation ${presentationId} not found`)
  return renamed
}

export function removePresentation(database: DatabaseSync, id: unknown): void {
  const presentationId = parsePresentationId(id)
  if (!markPresentationDeleted(database, presentationId)) {
    throw new Error(`Presentation ${presentationId} not found`)
  }
}
