import { useLiveStore } from '../../shared/liveStore'

export function useLivePreview() {
  const live = useLiveStore((state) => state.live)
  const errorMessage = useLiveStore((state) => state.errorMessage)
  return { live, errorMessage }
}
