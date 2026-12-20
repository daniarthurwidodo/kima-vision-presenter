import Joi from 'joi'
import { MOVE_DIRECTIONS, type MoveDirection } from '../../../shared/api'
import { validate } from '../../core/validate'

const MAX_NAME_LENGTH = 200

const inputSchema = Joi.object<{ name: string }>({
  name: Joi.string().trim().max(MAX_NAME_LENGTH).required()
}).required()

const directionSchema = Joi.string<MoveDirection>()
  .valid(...Object.values(MOVE_DIRECTIONS))
  .required()

export function parsePlaylistInput(input: unknown): { name: string } {
  return validate(inputSchema, input, 'playlist')
}

export function parseDirection(direction: unknown): MoveDirection {
  return validate(directionSchema, direction, 'direction')
}
