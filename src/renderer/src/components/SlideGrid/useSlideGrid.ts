import { useMemo } from 'react'
import { parseSlides } from '../../../../shared/slides'
import { useLiveStore } from '../../shared/liveStore'
import { useSelectedPresentation } from '../../shared/presentationsStore'
import { useViewStore } from '../../shared/viewStore'

export function useSlideGrid() {
  const presentation = useSelectedPresentation()
  const liveText = useLiveStore((state) => state.live.text)
  const showSlide = useLiveStore((state) => state.showSlide)
  const thumbnailWidth = useViewStore((state) => state.thumbnailWidth)
  const slides = useMemo(() => parseSlides(presentation?.body ?? ''), [presentation?.body])
  const isShown = ({ text }: { text: string }, index: number) =>
    liveText?.presentationId === presentation?.id && liveText?.slideIndex === index && liveText.content === text
  const found = slides.findIndex(isShown)
  const liveIndex = found < 0 ? null : found

  return {
    thumbnailWidth,
    presentationId: presentation?.id,
    hasPresentation: Boolean(presentation),
    slides,
    liveIndex,
    goLive: (index: number) => presentation && void showSlide(presentation.id, index)
  }
}
