import { expect, test } from '@playwright/test'
import { parseSlides } from '../src/shared/slides'

test('a blank line starts a new slide', () => {
  expect(parseSlides('one\ntwo\n\n\nthree')).toEqual([
    { text: 'one\ntwo', groupLabel: '' },
    { text: 'three', groupLabel: '' }
  ])
})

test('label lines group the slides after them and are not shown as text', () => {
  expect(parseSlides('Verse 1\na\n\nb\n\nChorus\n\nc')).toEqual([
    { text: 'a', groupLabel: 'Verse 1' },
    { text: 'b', groupLabel: 'Verse 1' },
    { text: 'c', groupLabel: 'Chorus' }
  ])
})

test('handles empty text, Windows line endings and a label with nothing after it', () => {
  expect(parseSlides('')).toEqual([])
  expect(parseSlides('  \n \n')).toEqual([])
  expect(parseSlides('a\r\n\r\nb').map((slide) => slide.text)).toEqual(['a', 'b'])
  expect(parseSlides('a\n\nBridge')).toEqual([{ text: 'a', groupLabel: '' }])
})
