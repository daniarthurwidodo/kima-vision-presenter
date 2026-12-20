import { extname, isAbsolute } from 'node:path'
import type { SQLOutputValue } from 'node:sqlite'
import Joi from 'joi'
import { MEDIA_KINDS, MEDIA_SCHEME, type Media, type MediaKind } from '../../../shared/api'
import { validate } from '../../core/validate'

export const MEDIA_HOST = 'item'

export const MEDIA_TYPES: Record<string, { kind: MediaKind; mimeType: string }> = {
  '.png': { kind: MEDIA_KINDS.image, mimeType: 'image/png' },
  '.jpg': { kind: MEDIA_KINDS.image, mimeType: 'image/jpeg' },
  '.jpeg': { kind: MEDIA_KINDS.image, mimeType: 'image/jpeg' },
  '.webp': { kind: MEDIA_KINDS.image, mimeType: 'image/webp' },
  '.mp4': { kind: MEDIA_KINDS.video, mimeType: 'video/mp4' },
  '.webm': { kind: MEDIA_KINDS.video, mimeType: 'video/webm' }
}

export const getMediaType = (filePath: string) => MEDIA_TYPES[extname(filePath).toLowerCase()]

const pathSchema = Joi.string()
  .required()
  .custom((filePath: string, helpers) =>
    isAbsolute(filePath) && getMediaType(filePath) ? filePath : helpers.error('any.invalid')
  )

export function parseMediaPath(filePath: unknown): string {
  return validate(pathSchema, filePath, 'media file')
}

export function toMedia(row: Record<string, SQLOutputValue>): Media {
  return {
    id: Number(row.id),
    name: String(row.name),
    kind: row.kind === MEDIA_KINDS.video ? MEDIA_KINDS.video : MEDIA_KINDS.image,
    url: `${MEDIA_SCHEME}://${MEDIA_HOST}/${Number(row.id)}`
  }
}
