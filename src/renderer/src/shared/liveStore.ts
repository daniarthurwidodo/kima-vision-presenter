import { create } from 'zustand'
import { LAYERS, type Layer, type LiveState } from '../../../shared/api'
import { attempt } from './attempt'

interface LiveStoreState {
  live: LiveState
  errorMessage: string
  showSlide: (presentationId: number, slideIndex: number) => Promise<boolean>
  showBackground: (mediaId: number) => Promise<boolean>
  clear: (layer?: Layer) => Promise<boolean>
}

export const useLiveStore = create<LiveStoreState>()((set) => {
  const run = (action: () => Promise<void>) => attempt((errorMessage) => set({ errorMessage }), action)

  return {
    live: { text: null, background: null },
    errorMessage: '',
    showSlide: (presentationId, slideIndex) => run(() => window.appApi.live.showSlide(presentationId, slideIndex)),
    showBackground: (mediaId) => run(() => window.appApi.live.showBackground(mediaId)),
    clear: (layer = LAYERS.all) => run(() => window.appApi.live.clear(layer))
  }
})

// Every window that imports this store follows the live state for as long as it is open.
window.appApi.live.onChange((live) => useLiveStore.setState({ live }))
void attempt(
  (errorMessage) => useLiveStore.setState({ errorMessage }),
  async () => useLiveStore.setState({ live: await window.appApi.live.get() })
)
