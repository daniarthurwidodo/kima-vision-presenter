import { app } from 'electron'
import type { Logger } from 'pino'

const ERROR_LEVEL = 'error'
const NORMAL_EXIT = 'clean-exit'

// One place that writes every failure to the log: main, windows and helper processes.
export function recordErrors(logger: Logger): void {
  process.on('uncaughtExceptionMonitor', (error) => logger.fatal({ err: error }, 'uncaught exception'))
  process.on('unhandledRejection', (reason) => logger.error({ err: reason }, 'unhandled promise rejection'))
  app.on('render-process-gone', (_event, _contents, details) => logger.error({ details }, 'window process ended'))
  app.on('child-process-gone', (_event, details) => {
    if (details.reason !== NORMAL_EXIT) logger.error({ details }, 'helper process ended')
  })

  // Covers uncaught errors, rejected promises, console errors and policy violations in every window.
  app.on('web-contents-created', (_created, contents) => {
    contents.on('console-message', ({ level, message, sourceId, lineNumber }) => {
      if (level === ERROR_LEVEL) logger.error({ sourceId, lineNumber, page: contents.getURL() }, message)
    })
    contents.on('preload-error', (_event, preloadPath, error) => logger.error({ err: error, preloadPath }, 'preload failed'))
    contents.on('did-fail-load', (_event, code, description, url) =>
      logger.error({ code, description, url }, 'page failed to load')
    )
  })
}
