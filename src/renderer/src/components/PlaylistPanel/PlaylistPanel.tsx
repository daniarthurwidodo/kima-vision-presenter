import { Button, Flex, Heading, TextField } from '@radix-ui/themes'
import { ConfirmButton } from '../../shared/ConfirmButton'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { PlaylistItems } from './PlaylistItems'
import { usePlaylists } from './usePlaylists'

export function PlaylistPanel() {
  const { playlists, selected, presentationId, name, errorMessage, setName, setPlaylistId, submit, actions } =
    usePlaylists()

  return (
    <Flex asChild direction="column" gap="2">
      <section aria-label="Playlists">
        <Heading as="h2" size="2">Playlists</Heading>
        <form onSubmit={submit}>
          <Flex gap="2">
            <TextField.Root
              aria-label="New playlist name"
              placeholder="New playlist"
              value={name}
              onChange={(event) => setName(event.target.value)}
              style={{ flex: 1, minWidth: 0 }}
            />
            <Button type="submit" aria-label="Add playlist">+</Button>
          </Flex>
        </form>
        <ErrorMessage message={errorMessage} />
        <ul className="list">
          {playlists.map((playlist) => (
            <li key={playlist.id}>
              <button
                type="button"
                className="list-item"
                aria-current={playlist.id === selected?.id}
                onClick={() => setPlaylistId(playlist.id)}
              >
                {playlist.name}
              </button>
            </li>
          ))}
        </ul>
        {selected && (
          <>
            <PlaylistItems items={selected.items} onMove={actions.moveItem} onRemove={actions.removeItem} />
            <Flex gap="2" wrap="wrap">
              <Button
                size="1"
                variant="soft"
                disabled={presentationId === null}
                onClick={() =>
                  presentationId !== null && actions.addItem(selected.id, presentationId)
                }
              >
                Add selected presentation
              </Button>
              <ConfirmButton
                key={selected.id}
                label="Delete playlist"
                confirmLabel="Confirm delete"
                onConfirm={() => actions.removePlaylist(selected.id)}
              />
            </Flex>
          </>
        )}
      </section>
    </Flex>
  )
}
