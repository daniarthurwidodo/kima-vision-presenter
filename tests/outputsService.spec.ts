import { expect, test } from '@playwright/test'
import { createOutputsService, type OutputDisplay } from '../src/main/modules/outputs/outputs.service'

const bounds = { x: 0, y: 0, width: 100, height: 100 }
const NONE = { audience: false, stage: false }

function setup() {
  const displays: OutputDisplay[] = [
    { id: 1, label: 'Laptop', bounds },
    { id: 2, label: '', bounds }
  ]
  const opened: string[] = []
  const closed: string[] = []
  let operatorDisplayId = 1
  const moveOperatorTo = (id: number) => void (operatorDisplayId = id)
  const service = createOutputsService({
    listDisplays: () => displays,
    getOperatorDisplayId: () => operatorDisplayId,
    openWindow: (display, { role, isFullscreen }) => {
      const name = `${role} ${display.id} ${isFullscreen ? 'full' : 'window'}`
      opened.push(name)
      return { close: () => closed.push(name) }
    }
  })
  const shown = () => service.list().map((display) => display.outputs)
  return { service, displays, opened, closed, moveOperatorTo, shown }
}

test('opens each role fullscreen, except on the operator display, where both fit', () => {
  const { service, opened } = setup()
  service.setOutput('audience', 2, true)
  service.setOutput('audience', 1, true)
  service.setOutput('stage', 1, true)
  service.setOutput('stage', 1, true)
  expect(opened).toEqual(['audience 2 full', 'audience 1 window', 'stage 1 window'])
  expect(service.list()).toEqual([
    { id: 1, label: 'Laptop', isOperatorDisplay: true, outputs: { audience: true, stage: true } },
    { id: 2, label: 'Display 2', isOperatorDisplay: false, outputs: { audience: true, stage: false } }
  ])
})

test('a covered display shows one role: the newest choice wins', () => {
  const { service, closed, shown } = setup()
  service.setOutput('audience', 2, true)
  service.setOutput('stage', 2, true)
  expect(closed).toEqual(['audience 2 full'])
  expect(shown()[1]).toEqual({ audience: false, stage: true })
})

test('closes only the output that is unticked, unplugged or closed by hand', () => {
  const { service, displays, closed, shown } = setup()
  service.setOutput('audience', 1, true)
  service.setOutput('stage', 2, true)
  displays.pop()
  service.removeDisplay(2)
  expect(closed).toEqual(['stage 2 full'])
  expect(shown()).toEqual([{ audience: true, stage: false }])
  service.forget('audience', 1)
  expect(shown()).toEqual([NONE])
})

test('keeps only the audience when a shared display becomes covered', () => {
  for (const order of [['audience', 'stage'], ['stage', 'audience']]) {
    const { service, moveOperatorTo, shown, opened } = setup()
    moveOperatorTo(2)
    for (const role of order) service.setOutput(role, 2, true)
    moveOperatorTo(1)
    service.reconcile()
    service.reconcile()
    expect(shown()[1]).toEqual({ audience: true, stage: false })
    expect(opened.at(-1)).toBe('audience 2 full')
  }
})

test('refuses a display that is not connected, and unknown roles', () => {
  const { service } = setup()
  expect(() => service.setOutput('audience', 9, true)).toThrow(/not connected/)
  expect(() => service.setOutput('lobby', 2, true)).toThrow(/Invalid/)
  expect(() => service.setOutput('stage', '2', true)).toThrow(/Invalid/)
  expect(() => service.setOutput('stage', 2, 'yes')).toThrow(/Invalid/)
})

test('uncovers the operator when their window ends up on an output display', () => {
  const { service, opened, closed, moveOperatorTo } = setup()
  service.setOutput('audience', 2, true)
  moveOperatorTo(2)
  service.reconcile()
  service.reconcile()
  expect(closed).toEqual(['audience 2 full'])
  expect(opened).toEqual(['audience 2 full', 'audience 2 window'])
})
