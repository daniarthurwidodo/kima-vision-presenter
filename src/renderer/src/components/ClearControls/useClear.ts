import { LAYERS } from '../../../../shared/api'
import { useLiveStore } from '../../shared/liveStore'

export function useClear() {
  const clear = useLiveStore((state) => state.clear)
  const hasText = useLiveStore((state) => state.live.text !== null)
  const hasBackground = useLiveStore((state) => state.live.background !== null)
  const activeLayers = {
    [LAYERS.all]: hasText || hasBackground,
    [LAYERS.text]: hasText,
    [LAYERS.background]: hasBackground
  }
  return { clear, activeLayers }
}
