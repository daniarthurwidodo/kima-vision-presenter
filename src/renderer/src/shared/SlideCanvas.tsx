import type { CSSProperties } from 'react'
import { MEDIA_KINDS, type LiveState } from '../../../shared/api'
import './slideCanvas.css'
import { countLines } from './countLines'

interface SlideCanvasProps {
  text?: string
  background?: LiveState['background']
  isFullWindow?: boolean
}

// Draws the two layers: background below, text above. Used by outputs, preview and thumbnails.
export function SlideCanvas({ text, background, isFullWindow }: SlideCanvasProps) {
  return (
    <div className={isFullWindow ? 'slide-canvas slide-canvas-full' : 'slide-canvas'}>
      {background?.kind === MEDIA_KINDS.video && (
        <video key={background.url} src={background.url} autoPlay loop muted playsInline />
      )}
      {background?.kind === MEDIA_KINDS.image && <img src={background.url} alt="" />}
      {text && <p style={{ '--lines': countLines(text) } as CSSProperties}>{text}</p>}
    </div>
  )
}
