import { SlideCanvas } from '../../shared/SlideCanvas'
import { useOutput } from './useOutput'

export function OutputScreen() {
  const live = useOutput()
  return <SlideCanvas isFullWindow text={live.text?.content} background={live.background} />
}
