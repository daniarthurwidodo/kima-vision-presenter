import { THUMBNAIL_WIDTH } from '../../shared/viewStore'
import { useThumbnailWidth } from './useThumbnailWidth'

export function SlideSizeSlider() {
  const { thumbnailWidth, setThumbnailWidth } = useThumbnailWidth()

  return (
    <div id="slide-size" className="view-bar">
      <span className="typcn typcn-th-large" aria-hidden="true" />
      <input
        type="range"
        aria-label="Thumbnail size"
        min={THUMBNAIL_WIDTH.min}
        max={THUMBNAIL_WIDTH.max}
        value={thumbnailWidth}
        onChange={(event) => setThumbnailWidth(Number(event.target.value))}
      />
    </div>
  )
}
