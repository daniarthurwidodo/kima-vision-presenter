import Joi from 'joi'
import type { DisplayInfo } from '../../../shared/api'
import { validate } from '../../core/validate'

interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

export interface OutputDisplay {
  id: number
  label: string
  bounds: Rectangle
  workArea?: Rectangle
}

export interface OutputsDependencies {
  listDisplays: () => OutputDisplay[]
  getOperatorDisplayId: () => number
  openWindow: (display: OutputDisplay, isFullscreen: boolean) => { close: () => void }
}

const displayIdSchema = Joi.number().integer().strict().required()
const enabledSchema = Joi.boolean().strict().required()

export function createOutputsService({ listDisplays, getOperatorDisplayId, openWindow }: OutputsDependencies) {
  const outputs = new Map<number, { close: () => void; isFullscreen: boolean }>()

  function close(displayId: number): void {
    const output = outputs.get(displayId)
    outputs.delete(displayId)
    output?.close()
  }

  // Never cover the display the operator is working on.
  function open(displayId: number): void {
    const display = listDisplays().find(({ id }) => id === displayId)
    if (!display) throw new Error(`Display ${displayId} is not connected`)
    if (outputs.has(displayId)) return
    const isFullscreen = displayId !== getOperatorDisplayId()
    outputs.set(displayId, { ...openWindow(display, isFullscreen), isFullscreen })
  }

  // The operator window can land on an output display: reopen that output as a normal window.
  function reconcile(): void {
    for (const [displayId, { isFullscreen }] of [...outputs]) {
      if (isFullscreen === (displayId !== getOperatorDisplayId())) continue
      close(displayId)
      open(displayId)
    }
  }

  return {
    list: (): DisplayInfo[] =>
      listDisplays().map(({ id, label }, index) => ({
        id,
        label: label || `Display ${index + 1}`,
        isOperatorDisplay: id === getOperatorDisplayId(),
        isOutput: outputs.has(id)
      })),
    setOutput(displayId: unknown, isEnabled: unknown): void {
      const id = validate(displayIdSchema, displayId, 'display id')
      if (validate(enabledSchema, isEnabled, 'output setting')) return open(id)
      close(id)
    },
    removeDisplay: close,
    reconcile,
    forget: (displayId: number) => void outputs.delete(displayId),
    closeAll: () => [...outputs.keys()].forEach(close)
  }
}

export type OutputsService = ReturnType<typeof createOutputsService>
