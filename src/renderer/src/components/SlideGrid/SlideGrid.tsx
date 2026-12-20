import { SlideCanvas } from '../../shared/SlideCanvas'
import { slideElementId } from '../../shared/slideElementId'
import { useSlideGrid } from './useSlideGrid'

export function SlideGrid() {
  const { presentationId, hasPresentation, slides, liveIndex, goLive } = useSlideGrid()

  return (
    <section aria-label="Slides">
      {!hasPresentation && <p className="hint">Choose a presentation in the library.</p>}
      {hasPresentation && slides.length === 0 && <p className="hint">Add text to make slides.</p>}
      <div className="slide-grid">
        {slides.map((slide, index) => {
          const id = slideElementId(presentationId, index)
          return (
            <button
              key={id}
              id={id}
              type="button"
              className="slide-thumb"
              aria-label={`Slide ${index + 1}`}
              aria-describedby={`${id}-text`}
              aria-pressed={index === liveIndex}
              onClick={() => goLive(index)}
            >
              <div id={`${id}-text`}>
                <SlideCanvas text={slide.text} />
                <span className="slide-caption">
                  <span>{index + 1}</span>
                  {index === liveIndex && <strong>Live</strong>}
                  <span>{slide.groupLabel}</span>
                </span>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
