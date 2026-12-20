import { useEffect } from 'react'
import { CLEAR_KEYS } from '../../shared/clearKeys'
import { useLiveStore } from '../../shared/liveStore'

const CLOSE_KEY = 'Escape'

// Escape is the way out of an output covering a display; clear keys work even if it has focus.
function handleKey(event: KeyboardEvent): void {
  if (event.key === CLOSE_KEY) return window.close()
  const layer = CLEAR_KEYS[event.key]
  if (layer) void useLiveStore.getState().clear(layer)
}

export function useOutput() {
  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return useLiveStore((state) => state.live)
}
