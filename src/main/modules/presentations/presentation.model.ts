import Joi from 'joi'
import type { SQLOutputValue } from 'node:sqlite'
import type { Presentation, PresentationInput } from '../../../shared/api'
import { validate } from '../../core/validate'

const MAX_TITLE_LENGTH = 200
const MAX_BODY_LENGTH = 20_000

const inputSchema = Joi.object<PresentationInput>({
  title: Joi.string().trim().max(MAX_TITLE_LENGTH).required(),
  body: Joi.string().allow('').max(MAX_BODY_LENGTH).default('')
}).required()

const updateSchema = inputSchema.keys({ body: Joi.string().allow('').max(MAX_BODY_LENGTH).required() })

export function parsePresentationInput(input: unknown): PresentationInput {
  return validate(inputSchema, input, 'presentation')
}

export function parsePresentationUpdate(input: unknown): PresentationInput {
  return validate(updateSchema, input, 'presentation')
}

export function toPresentation(row: Record<string, SQLOutputValue>): Presentation {
  return {
    id: Number(row.id),
    title: String(row.title),
    body: String(row.body),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  }
}
