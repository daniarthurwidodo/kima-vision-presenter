import Joi from 'joi'
import { validate } from './validate'

const LOG_LEVELS = ['fatal', 'error', 'warn', 'info', 'debug']
const DEFAULT_LOG_LEVEL = 'error'

export interface Settings {
  LOG_LEVEL: string
  ELECTRON_RENDERER_URL?: string
}

const settingsSchema = Joi.object<Settings>({
  LOG_LEVEL: Joi.string()
    .valid(...LOG_LEVELS)
    .default(DEFAULT_LOG_LEVEL),
  ELECTRON_RENDERER_URL: Joi.string().uri()
}).unknown(true)

export function loadSettings(environment: NodeJS.ProcessEnv): Settings {
  return validate(settingsSchema, environment, 'environment settings')
}
