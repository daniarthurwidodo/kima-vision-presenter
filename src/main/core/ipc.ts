import { ipcMain } from 'electron'
import type { Logger } from 'pino'

export type Handle = (channel: string, handler: (...args: unknown[]) => unknown) => void

export function createHandle(logger: Logger): Handle {
  return (channel, handler) => {
    ipcMain.handle(channel, async (_event, ...args: unknown[]) => {
      try {
        return await handler(...args)
      } catch (error) {
        logger.error({ err: error, channel }, 'request failed')
        throw error
      }
    })
  }
}
