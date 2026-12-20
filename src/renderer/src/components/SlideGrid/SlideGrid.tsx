import type { CSSProperties } from 'react'
import { groupKind } from '../../shared/groupKind'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { slideElementId } from '../../shared/slideElementId'
import { useSlideGrid } from './useSlideGrid'

export function SlideGrid() {
  const { thumbnailWidth, presentationId, hasPresentation, slides, liveIndex, goLive } = useSlideGrid()

  return (
    <section id="slides" aria-label="Slides" className="slides">
      {!hasPresentation && <p className="hint">Choose a presentation in the library.</p>}
      {hasPresentation && slides.length === 0 && <p className="hint">Add text to make slides.</p>}
      <div className="slide-grid" style={{ '--thumbnail-width': `${thumbnailWidth}px` } as CSSProperties}>
        {slides.map((slide, index) => {
          const id = slideElementId(presentationId, index)
          return (
            <button
              key={id}
              id={id}
              type="button"
              className="slide-thumb"
              data-group={groupKind(slide.groupLabel)}
              aria-label={`Slide ${index + 1}`}
              aria-describedby={`${id}-text`}
              aria-pressed={index === liveIndex}
              onClick={() => goLive(index)}
            >
              <div id={`${id}-text`}>
                <SlideCanvas text={slide.text} />
                <span className="slide-caption">
                  <span>{index + 1}</span>
                  <span className="group-label">{slide.groupLabel !== slides[index - 1]?.groupLabel && slide.groupLabel}</span>
                  {index === liveIndex && <strong>Live</strong>}
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
