import { expect, test } from '@playwright/test'
import { loadSettings } from '../src/main/core/settings'

test('log level defaults to error', () => {
  expect(loadSettings({}).LOG_LEVEL).toBe('error')
})

test('unknown log level is rejected with a clear message', () => {
  expect(() => loadSettings({ LOG_LEVEL: 'loud' })).toThrow(/Invalid environment settings.*LOG_LEVEL/)
})
