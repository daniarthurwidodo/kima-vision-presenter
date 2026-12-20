import { useState, type KeyboardEvent, type PointerEvent } from 'react'

const HEIGHT = { min: 120, initial: 170, step: 20 }
const MAX_WINDOW_SHARE = 0.5
const KEY_STEPS: Record<string, number> = { ArrowUp: HEIGHT.step, ArrowDown: -HEIGHT.step }

const maxHeight = () => Math.round(window.innerHeight * MAX_WINDOW_SHARE)
const clamp = (height: number) => Math.min(Math.max(Math.round(height), HEIGHT.min), maxHeight())

// For a panel docked to the bottom, resized by a handle on its top edge.
export function useResizeHeight() {
  const [height, setHeight] = useState(HEIGHT.initial)

  // Capture keeps the drag going when the pointer leaves the thin handle.
  function startDrag(event: PointerEvent<HTMLElement>): void {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function drag({ currentTarget, pointerId, clientY }: PointerEvent<HTMLElement>): void {
    const panel = currentTarget.parentElement
    if (!panel || !currentTarget.hasPointerCapture(pointerId)) return
    setHeight(clamp(panel.getBoundingClientRect().bottom - clientY))
  }

  function nudge(event: KeyboardEvent): void {
    const step = KEY_STEPS[event.key]
    if (!step) return
    event.preventDefault()
    setHeight((current) => clamp(current + step))
  }

  return {
    height,
    handleProps: {
      'aria-valuenow': height,
      'aria-valuemin': HEIGHT.min,
      'aria-valuemax': maxHeight(),
      onPointerDown: startDrag,
      onPointerMove: drag,
      onKeyDown: nudge
    }
  }
}
