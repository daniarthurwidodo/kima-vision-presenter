import { Button, Flex, Heading } from '@radix-ui/themes'
import { ConfirmButton } from '../../shared/ConfirmButton'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { useMedia } from './useMedia'

export function MediaStrip() {
  const { media, errorMessage, liveMediaId, showBackground, add, remove } = useMedia()

  return (
    <Flex asChild direction="column" gap="2">
      <section aria-label="Backgrounds">
        <Flex gap="3" align="center">
          <Heading as="h2" size="2">Backgrounds</Heading>
          <Button size="1" variant="soft" onClick={() => void add()}>Add background</Button>
          <ErrorMessage message={errorMessage} />
        </Flex>
        <div className="media-strip">
          {media.map(({ id, name, kind, url }) => (
            <div key={id} className="media-item">
              <button
                type="button"
                className="slide-thumb"
                aria-label={name}
                aria-pressed={id === liveMediaId}
                onClick={() => void showBackground(id)}
              >
                <SlideCanvas background={{ mediaId: id, kind, url }} />
                <span className="slide-caption">{name}</span>
              </button>
              <ConfirmButton
                label="✕"
                confirmLabel="Remove?"
                ariaLabel={`Remove ${name}`}
                confirmAriaLabel={`Confirm removing ${name}`}
                onConfirm={() => void remove(id)}
              />
            </div>
          ))}
        </div>
      </section>
    </Flex>
  )
}
