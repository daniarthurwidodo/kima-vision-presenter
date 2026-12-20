import type { Migration } from '../core/migrate'
import { createPresentations } from './001-createPresentations'

export const MIGRATIONS: Migration[] = [createPresentations]
