import type Joi from 'joi'

export function validate<T>(schema: Joi.Schema<T>, input: unknown, label: string): T {
  const { value, error } = schema.validate(input)
  if (error) throw new Error(`Invalid ${label}: ${error.message}`)
  return value
}
