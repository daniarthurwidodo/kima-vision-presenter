import { IconButton } from '@radix-ui/themes'
import { MOVE_DIRECTIONS, type MoveDirection, type PlaylistItem } from '../../../../shared/api'
import { ConfirmButton } from '../../shared/ConfirmButton'
import { usePresentationsStore } from '../../shared/presentationsStore'

const MOVES = [
  { direction: MOVE_DIRECTIONS.up, icon: 'typcn-arrow-up' },
  { direction: MOVE_DIRECTIONS.down, icon: 'typcn-arrow-down' }
]

interface PlaylistItemsProps {
  items: PlaylistItem[]
  onMove: (itemId: number, direction: MoveDirection) => void
  onRemove: (itemId: number) => void
}

export function PlaylistItems({ items, onMove, onRemove }: PlaylistItemsProps) {
  const select = usePresentationsStore((state) => state.select)
  const selectedId = usePresentationsStore((state) => state.selectedId)

  return (
    <ol className="list">
      {items.map((item) => (
        <li key={item.id} className="playlist-item">
          <button
            type="button"
            className="list-item playlist-item-title"
            aria-current={item.presentationId === selectedId}
            onClick={() => select(item.presentationId)}
          >
            {item.title}
          </button>
          {MOVES.map(({ direction, icon }) => (
            <IconButton
              key={direction}
              size="1"
              variant="ghost"
              aria-label={`Move ${item.title} ${direction}`}
              onClick={() => onMove(item.id, direction)}
            >
              <span className={`typcn ${icon}`} aria-hidden="true" />
            </IconButton>
          ))}
          <ConfirmButton
            label="✕"
            confirmLabel="Remove?"
            ariaLabel={`Remove ${item.title}`}
            confirmAriaLabel={`Confirm removing ${item.title}`}
            onConfirm={() => onRemove(item.id)}
          />
        </li>
      ))}
    </ol>
  )
}
