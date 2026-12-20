import { ConfirmButton } from '../../shared/ConfirmButton'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { useMedia } from './useMedia'
import { useResizeHeight } from './useResizeHeight'

export function MediaStrip() {
  const { isOpen, media, errorMessage, liveMediaId, showBackground, add, remove } = useMedia()
  const { height, handleProps } = useResizeHeight()

  return (
    <section id="media-bin" aria-label="Backgrounds" className="media-bin" style={{ height }} hidden={!isOpen}>
      <div
        className="media-resizer"
        role="separator"
        aria-orientation="horizontal"
        aria-label="Resize media"
        tabIndex={0}
        {...handleProps}
      />
      <div className="media-side">
        <h2 className="panel-title">Media</h2>
        <button type="button" className="list-item" onClick={() => void add()}>
          <span className="playlist-icon typcn typcn-plus" aria-hidden="true" />
          Add background
        </button>
        <ErrorMessage message={errorMessage} />
      </div>
      <div className="media-strip">
        {media.map(({ id, name, kind, url }) => (
          <div key={id} className="media-item">
            <button
              type="button"
              className="media-thumb"
              aria-label={name}
              aria-pressed={id === liveMediaId}
              onClick={() => void showBackground(id)}
            >
              <SlideCanvas background={{ mediaId: id, kind, url }} />
            </button>
            <div className="media-caption">
              <span>{name}</span>
              <ConfirmButton
                label="✕"
                confirmLabel="Remove?"
                ariaLabel={`Remove ${name}`}
                confirmAriaLabel={`Confirm removing ${name}`}
                onConfirm={() => void remove(id)}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
