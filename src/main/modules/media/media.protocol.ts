import { protocol } from 'electron'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import type { DatabaseSync } from 'node:sqlite'
import { Readable } from 'node:stream'
import type { Logger } from 'pino'
import { MEDIA_SCHEME } from '../../../shared/api'
import { getMediaType, MEDIA_HOST } from './media.model'
import { parseRange } from './media.range'
import { findMediaFile } from './media.service'

// Must run before the app is ready.
export function registerMediaScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: MEDIA_SCHEME, privileges: { standard: true, secure: true, stream: true, supportFetchAPI: true } }
  ])
}

// Video needs byte ranges to loop and seek.
async function serveFile(filePath: string, rangeHeader: string | null): Promise<Response> {
  const { size } = await stat(filePath)
  const range = parseRange(rangeHeader, size)
  const headers: Record<string, string> = {
    'Content-Type': getMediaType(filePath).mimeType,
    'Accept-Ranges': 'bytes',
    'Content-Length': String(range ? range.end - range.start + 1 : size)
  }
  if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`
  const body = Readable.toWeb(createReadStream(filePath, range ?? {})) as ReadableStream
  return new Response(body, { status: range ? 206 : 200, headers })
}

// Only registered media can be read: the address carries an id, never a path.
export function handleMediaProtocol(database: DatabaseSync, logger: Logger): void {
  protocol.handle(MEDIA_SCHEME, async (request) => {
    try {
      const { host, pathname } = new URL(request.url)
      if (host !== MEDIA_HOST) return new Response(null, { status: 404 })
      const { filePath } = findMediaFile(database, Number(pathname.slice(1)))
      return await serveFile(filePath, request.headers.get('Range'))
    } catch (error) {
      logger.error({ err: error, url: request.url }, 'media request failed')
      return new Response(null, { status: 404 })
    }
  })
}
