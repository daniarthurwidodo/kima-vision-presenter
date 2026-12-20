import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import type { LiveService } from './live.service'

export function registerLiveIpc(handle: Handle, live: LiveService): void {
  handle(CHANNELS.liveGet, () => live.getState())
  handle(CHANNELS.liveShowSlide, (presentationId, slideIndex) => live.showSlide(presentationId, slideIndex))
  handle(CHANNELS.liveShowBackground, (mediaId) => live.showBackground(mediaId))
  handle(CHANNELS.liveClear, (layer) => live.clear(layer))
}
