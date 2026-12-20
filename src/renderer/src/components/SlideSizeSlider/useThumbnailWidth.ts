import { useViewStore } from '../../shared/viewStore'

export function useThumbnailWidth() {
  const thumbnailWidth = useViewStore((state) => state.thumbnailWidth)
  const { setThumbnailWidth } = useViewStore.getState()
  return { thumbnailWidth, setThumbnailWidth }
}
