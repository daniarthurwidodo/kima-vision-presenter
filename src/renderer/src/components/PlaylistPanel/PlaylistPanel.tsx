import { Button, Flex, IconButton, TextField } from '@radix-ui/themes'
import { ConfirmButton } from '../../shared/ConfirmButton'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { PlaylistItems } from './PlaylistItems'
import { usePlaylists } from './usePlaylists'

export function PlaylistPanel() {
  const { playlists, selected, presentationId, name, errorMessage, setName, setPlaylistId, submit, actions } =
    usePlaylists()

  return (
    <section id="playlists" aria-label="Playlists" className="playlists">
      <div className="panel">
        <h2 className="panel-title">Playlist</h2>
        <form onSubmit={submit} className="panel-form">
          <TextField.Root
            size="1"
            aria-label="New playlist name"
            placeholder="New playlist"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <IconButton type="submit" size="1" variant="ghost" color="gray" aria-label="Add playlist">
            <span className="typcn typcn-plus" aria-hidden="true" />
          </IconButton>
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
                <span className="playlist-icon typcn typcn-th-list" aria-hidden="true" />
                {playlist.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {selected && (
        <div className="item-list">
          <p className="item-count">{selected.items.length} items</p>
          <PlaylistItems items={selected.items} onMove={actions.moveItem} onRemove={actions.removeItem} />
          <Flex gap="2" wrap="wrap" p="2">
            <Button
              size="1"
              variant="soft"
              disabled={presentationId === null}
              onClick={() => presentationId !== null && actions.addItem(selected.id, presentationId)}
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
        </div>
      )}
    </section>
  )
}
