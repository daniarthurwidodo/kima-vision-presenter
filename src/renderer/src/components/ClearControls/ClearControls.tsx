import { Button, Flex } from '@radix-ui/themes'
import { LAYERS } from '../../../../shared/api'
import { useClear } from './useClear'

const BUTTONS = [
  { layer: LAYERS.all, label: 'Clear all', key: 'F1' },
  { layer: LAYERS.text, label: 'Clear text', key: 'F2' },
  { layer: LAYERS.background, label: 'Clear background', key: 'F3' }
]

export function ClearControls() {
  const clear = useClear()

  return (
    <Flex gap="2" wrap="wrap">
      {BUTTONS.map(({ layer, label, key }) => (
        <Button key={layer} size="1" variant="soft" color="red" title={key} onClick={() => void clear(layer)}>
          {label}
        </Button>
      ))}
    </Flex>
  )
}
