import { LAYERS } from '../../../../shared/api'
import { useClear } from './useClear'

const BUTTONS = [
  { layer: LAYERS.all, label: 'Clear all', key: 'F1', icon: 'typcn-times' },
  { layer: LAYERS.text, label: 'Clear text', key: 'F2', icon: 'typcn-document-text' },
  { layer: LAYERS.background, label: 'Clear background', key: 'F3', icon: 'typcn-image' }
]

export function ClearControls() {
  const { clear, activeLayers } = useClear()

  return (
    <div id="clear-controls" className="clear-strip">
      {BUTTONS.map(({ layer, label, key, icon }) => (
        <button
          key={layer}
          type="button"
          className={layer === LAYERS.all ? 'clear-button clear-all' : 'clear-button'}
          aria-label={label}
          title={`${label} (${key})`}
          data-active={activeLayers[layer]}
          onClick={() => void clear(layer)}
        >
          <span className={`typcn ${icon}`} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
