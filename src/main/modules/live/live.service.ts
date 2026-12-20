import Joi from 'joi'
import type { DatabaseSync } from 'node:sqlite'
import { LAYERS, type Layer, type LiveState } from '../../../shared/api'
import { parseSlides } from '../../../shared/slides'
import { validate } from '../../core/validate'
import { findMediaFile } from '../media/media.service'
import { findPresentation } from '../presentations/presentation.service'

const slideIndexSchema = Joi.number().integer().min(0).strict().required()
const layerSchema = Joi.string<Layer>()
  .valid(...Object.values(LAYERS))
  .required()

const EMPTY_STATE: LiveState = { text: null, background: null }

const CLEARED: Record<Layer, Partial<LiveState>> = {
  [LAYERS.text]: { text: null },
  [LAYERS.background]: { background: null },
  [LAYERS.all]: EMPTY_STATE
}

function readSlide(database: DatabaseSync, presentationId: unknown, slideIndex: unknown): LiveState['text'] {
  const { id, body } = findPresentation(database, presentationId)
  const index = validate(slideIndexSchema, slideIndex, 'slide number')
  const [slide, following] = parseSlides(body).slice(index)
  if (!slide) throw new Error(`Presentation ${id} has no slide ${index + 1}`)
  return { presentationId: id, slideIndex: index, content: slide.text, next: following?.text ?? '' }
}

// The single source of truth for what is on screen. Held in memory only.
export function createLiveService(database: DatabaseSync) {
  let state = EMPTY_STATE
  const listeners: ((next: LiveState) => void)[] = []

  function change(partial: Partial<LiveState>): void {
    state = { ...state, ...partial }
    for (const listener of listeners) listener(state)
  }

  return {
    getState: () => state,
    onChange: (listener: (next: LiveState) => void) => void listeners.push(listener),
    showSlide: (presentationId: unknown, slideIndex: unknown) =>
      change({ text: readSlide(database, presentationId, slideIndex) }),
    showBackground: (mediaId: unknown) => {
      const { media } = findMediaFile(database, mediaId)
      change({ background: { mediaId: media.id, kind: media.kind, url: media.url } })
    },
    clear: (layer: unknown) => change(CLEARED[validate(layerSchema, layer, 'layer')])
  }
}

export type LiveService = ReturnType<typeof createLiveService>
