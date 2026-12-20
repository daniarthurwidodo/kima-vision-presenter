import Joi from 'joi'
import { OUTPUT_ROLES, type DisplayInfo, type OutputRole } from '../../../shared/api'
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

export interface OutputKind {
  role: OutputRole
  isFullscreen: boolean
}

export interface OutputsDependencies {
  listDisplays: () => OutputDisplay[]
  getOperatorDisplayId: () => number
  openWindow: (display: OutputDisplay, kind: OutputKind) => { close: () => void }
}

interface Output extends OutputKind {
  displayId: number
  close: () => void
}

const roleSchema = Joi.string<OutputRole>()
  .valid(...Object.values(OUTPUT_ROLES))
  .required()
const displayIdSchema = Joi.number().integer().strict().required()
const enabledSchema = Joi.boolean().strict().required()

// Reopened in this order, so the audience wins when two outputs end up covering one display.
const REOPEN_ORDER: OutputRole[] = [OUTPUT_ROLES.stage, OUTPUT_ROLES.audience]

const keyOf = (role: OutputRole, displayId: number) => `${role}:${displayId}`

export function createOutputsService({ listDisplays, getOperatorDisplayId, openWindow }: OutputsDependencies) {
  const outputs = new Map<string, Output>()

  function close(role: OutputRole, displayId: number): void {
    const output = outputs.get(keyOf(role, displayId))
    outputs.delete(keyOf(role, displayId))
    output?.close()
  }

  const closeDisplay = (displayId: number) => REOPEN_ORDER.forEach((role) => close(role, displayId))

  // Never cover the display the operator is working on. A covered display has room for one output.
  function open(role: OutputRole, displayId: number): void {
    const display = listDisplays().find(({ id }) => id === displayId)
    if (!display) throw new Error(`Display ${displayId} is not connected`)
    if (outputs.has(keyOf(role, displayId))) return
    const isFullscreen = displayId !== getOperatorDisplayId()
    if (isFullscreen) closeDisplay(displayId)
    const window = openWindow(display, { role, isFullscreen })
    outputs.set(keyOf(role, displayId), { ...window, role, displayId, isFullscreen })
  }

  // The operator window can move onto or off an output display: reopen those outputs to match.
  function reconcile(): void {
    const stale = [...outputs.values()]
      .filter(({ displayId, isFullscreen }) => isFullscreen === (displayId === getOperatorDisplayId()))
      .sort((first, second) => REOPEN_ORDER.indexOf(first.role) - REOPEN_ORDER.indexOf(second.role))
    stale.forEach(({ role, displayId }) => close(role, displayId))
    stale.forEach(({ role, displayId }) => open(role, displayId))
  }

  return {
    list: (): DisplayInfo[] =>
      listDisplays().map(({ id, label }, index) => ({
        id,
        label: label || `Display ${index + 1}`,
        isOperatorDisplay: id === getOperatorDisplayId(),
        outputs: {
          audience: outputs.has(keyOf(OUTPUT_ROLES.audience, id)),
          stage: outputs.has(keyOf(OUTPUT_ROLES.stage, id))
        }
      })),
    setOutput(role: unknown, displayId: unknown, isEnabled: unknown): void {
      const outputRole = validate(roleSchema, role, 'output role')
      const id = validate(displayIdSchema, displayId, 'display id')
      if (validate(enabledSchema, isEnabled, 'output setting')) return open(outputRole, id)
      close(outputRole, id)
    },
    removeDisplay: closeDisplay,
    reconcile,
    forget: (role: OutputRole, displayId: number) => void outputs.delete(keyOf(role, displayId)),
    closeAll: () => [...outputs.values()].forEach(({ role, displayId }) => close(role, displayId))
  }
}

export type OutputsService = ReturnType<typeof createOutputsService>
