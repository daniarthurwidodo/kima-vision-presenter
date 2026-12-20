import { ErrorMessage } from '../../shared/ErrorMessage'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { useLivePreview } from './useLivePreview'

export function LivePreview() {
  const { live, errorMessage } = useLivePreview()

  return (
    <section id="live-preview" aria-label="Live preview" className="preview">
      <div className="preview-screen">
        <SlideCanvas text={live.text?.content} background={live.background} />
      </div>
      <ErrorMessage message={errorMessage} />
    </section>
  )
}
