import pino, { type Logger } from 'pino'

export function createLogger(filePath: string, level: string): Logger {
  return pino({ level }, pino.destination({ dest: filePath, mkdir: true, sync: true }))
}
