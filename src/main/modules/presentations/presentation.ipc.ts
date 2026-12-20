import type { DatabaseSync } from 'node:sqlite'
import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import { createPresentation, getPresentations, removePresentation, updatePresentation } from './presentation.service'

export function registerPresentationIpc(handle: Handle, database: DatabaseSync): void {
  handle(CHANNELS.presentationsList, () => getPresentations(database))
  handle(CHANNELS.presentationsCreate, (input) => createPresentation(database, input))
  handle(CHANNELS.presentationsUpdate, (id, input) => updatePresentation(database, id, input))
  handle(CHANNELS.presentationsRemove, (id) => removePresentation(database, id))
}
