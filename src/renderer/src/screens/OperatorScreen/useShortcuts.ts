import { useEffect } from 'react'
import { parseSlides } from '../../../../shared/slides'
import { CLEAR_KEYS } from '../../shared/clearKeys'
import { useLiveStore } from '../../shared/liveStore'
import { usePresentationsStore } from '../../shared/presentationsStore'
import { slideElementId } from '../../shared/slideElementId'

const STEP_KEYS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
const TYPING_SELECTOR = 'input, textarea, [contenteditable]'

// Focus follows the live slide, so Enter or Space cannot bring back an earlier one.
function focusSlide(presentationId: number, index: number): void {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  document.getElementById(slideElementId(presentationId, index))?.focus()
}

async function stepSlide(step: number): Promise<void> {
  const { live, showSlide } = useLiveStore.getState()
  if (!live.text) return
  const { presentationId, slideIndex, content } = live.text
  const presentation = usePresentationsStore.getState().presentations.find(({ id }) => id === presentationId)
  const slides = parseSlides(presentation?.body ?? '')
  // The text may have been edited since it went live, leaving the index past the end.
  const next = Math.min(Math.max(slideIndex + step, 0), slides.length - 1)
  if (next < 0 || (next === slideIndex && slides[next].text === content)) return
  if (await showSlide(presentationId, next)) focusSlide(presentationId, next)
}

function handleKey(event: KeyboardEvent): void {
  if (event.metaKey || event.ctrlKey || event.altKey) return
  const layer = CLEAR_KEYS[event.key]
  if (layer) {
    event.preventDefault()
    void useLiveStore.getState().clear(layer)
    return
  }
  const step = STEP_KEYS[event.key]
  const isTyping = event.target instanceof Element && event.target.closest(TYPING_SELECTOR)
  if (!step || isTyping) return
  event.preventDefault()
  if (!event.repeat) void stepSlide(step)
}

export function useShortcuts() {
  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])
}
