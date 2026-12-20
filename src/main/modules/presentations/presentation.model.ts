import Joi from 'joi'
import type { SQLOutputValue } from 'node:sqlite'
import { validate } from '../../core/validate'

const MAX_TITLE_LENGTH = 200

export interface Presentation {
  id: number
  title: string
  createdAt: string
  updatedAt: string
}

export interface PresentationInput {
  title: string
}

const inputSchema = Joi.object<PresentationInput>({
  title: Joi.string().trim().max(MAX_TITLE_LENGTH).required()
}).required()

const idSchema = Joi.number().integer().positive().strict().required()

export function parsePresentationInput(input: unknown): PresentationInput {
  return validate(inputSchema, input, 'presentation')
}

export function parsePresentationId(id: unknown): number {
  return validate(idSchema, id, 'presentation id')
}

export function toPresentation(row: Record<string, SQLOutputValue>): Presentation {
  return {
    id: Number(row.id),
    title: String(row.title),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  }
}
