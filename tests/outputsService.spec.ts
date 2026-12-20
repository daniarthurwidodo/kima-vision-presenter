import { expect, test } from '@playwright/test'
import { createOutputsService, type OutputDisplay } from '../src/main/modules/outputs/outputs.service'

const bounds = { x: 0, y: 0, width: 100, height: 100 }

function setup() {
  const displays: OutputDisplay[] = [
    { id: 1, label: 'Laptop', bounds },
    { id: 2, label: '', bounds }
  ]
  const opened: { id: number; fullscreen: boolean }[] = []
  const closed: number[] = []
  let operatorDisplayId = 1
  const moveOperatorTo = (id: number) => void (operatorDisplayId = id)
  const service = createOutputsService({
    listDisplays: () => displays,
    getOperatorDisplayId: () => operatorDisplayId,
    openWindow: (display, fullscreen) => {
      opened.push({ id: display.id, fullscreen })
      return { close: () => closed.push(display.id) }
    }
  })
  return { service, displays, opened, closed, moveOperatorTo }
}

test('opens fullscreen, except on the operator display', () => {
  const { service, opened } = setup()
  service.setOutput(2, true)
  service.setOutput(1, true)
  service.setOutput(1, true)
  expect(opened).toEqual([
    { id: 2, fullscreen: true },
    { id: 1, fullscreen: false }
  ])
  expect(service.list()).toEqual([
    { id: 1, label: 'Laptop', isOperatorDisplay: true, isOutput: true },
    { id: 2, label: 'Display 2', isOperatorDisplay: false, isOutput: true }
  ])
})

test('closes only the output that is unticked, unplugged or closed by hand', () => {
  const { service, displays, closed } = setup()
  service.setOutput(1, true)
  service.setOutput(2, true)
  displays.pop()
  service.removeDisplay(2)
  expect(closed).toEqual([2])
  expect(service.list()).toEqual([expect.objectContaining({ id: 1, isOutput: true })])
  service.forget(1)
  expect(service.list()[0].isOutput).toBe(false)
})

test('refuses a display that is not connected', () => {
  const { service } = setup()
  expect(() => service.setOutput(9, true)).toThrow(/not connected/)
  expect(() => service.setOutput('2', true)).toThrow(/Invalid/)
  expect(() => service.setOutput(2, 'yes')).toThrow(/Invalid/)
})

test('uncovers the operator when their window ends up on an output display', () => {
  const { service, opened, closed, moveOperatorTo } = setup()
  service.setOutput(2, true)
  moveOperatorTo(2)
  service.reconcile()
  service.reconcile()
  expect(closed).toEqual([2])
  expect(opened).toEqual([
    { id: 2, fullscreen: true },
    { id: 2, fullscreen: false }
  ])
})
