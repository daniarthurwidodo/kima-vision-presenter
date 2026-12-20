import type { Migration } from '../core/migrate'
import { createPresentations } from './001-createPresentations'
import { addPresentationBody } from './002-addPresentationBody'
import { createMediaItems } from './003-createMediaItems'
import { createPlaylists } from './004-createPlaylists'

export const MIGRATIONS: Migration[] = [createPresentations, addPresentationBody, createMediaItems, createPlaylists]
