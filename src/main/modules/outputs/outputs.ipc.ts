import { CHANNELS } from '../../../shared/api'
import type { Handle } from '../../core/ipc'
import type { OutputsService } from './outputs.service'

export function registerOutputsIpc(handle: Handle, outputs: OutputsService, onChange: () => void): void {
  handle(CHANNELS.displaysList, () => outputs.list())
  handle(CHANNELS.displaysSetOutput, (displayId, isEnabled) => {
    outputs.setOutput(displayId, isEnabled)
    onChange()
  })
}
