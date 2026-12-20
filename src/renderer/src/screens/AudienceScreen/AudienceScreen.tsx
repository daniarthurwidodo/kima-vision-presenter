import { SlideCanvas } from '../../shared/SlideCanvas'
import { useOutput } from '../../shared/useOutput'

export function AudienceScreen() {
  const live = useOutput()
  return <SlideCanvas isFullWindow text={live.text?.content} background={live.background} />
}
