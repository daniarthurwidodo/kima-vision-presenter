import Joi from 'joi'
import { validate } from './validate'

const idSchema = Joi.number().integer().positive().strict().required()

export function parseId(id: unknown, label: string): number {
  return validate(idSchema, id, `${label} id`)
}
