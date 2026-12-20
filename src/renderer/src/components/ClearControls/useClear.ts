import { useLiveStore } from '../../shared/liveStore'

export const useClear = () => useLiveStore((state) => state.clear)
