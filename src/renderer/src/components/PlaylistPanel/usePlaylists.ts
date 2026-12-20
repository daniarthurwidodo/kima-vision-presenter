import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { MoveDirection, Playlist } from '../../../../shared/api'
import { attempt } from '../../shared/attempt'
import { usePresentationsStore } from '../../shared/presentationsStore'

export function usePlaylists() {
  const presentations = usePresentationsStore((state) => state.presentations)
  const presentationId = usePresentationsStore((state) => state.selectedId)
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [playlistId, setPlaylistId] = useState<number | null>(null)
  const [name, setName] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const run = useCallback(
    (change: () => Promise<unknown>) =>
      attempt(setErrorMessage, async () => {
        await change()
        setPlaylists(await window.appApi.playlists.list())
      }),
    []
  )

  // Titles and removals in the library must show here too.
  useEffect(() => {
    void run(async () => {})
  }, [run, presentations])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const isAdded = await run(async () => setPlaylistId((await window.appApi.playlists.create({ name })).id))
    if (isAdded) setName('')
  }

  const selected = playlists.find(({ id }) => id === playlistId)
  const actions = {
    addItem: (id: number, addedId: number) => void run(() => window.appApi.playlists.addItem(id, addedId)),
    moveItem: (id: number, direction: MoveDirection) => void run(() => window.appApi.playlists.moveItem(id, direction)),
    removeItem: (id: number) => void run(() => window.appApi.playlists.removeItem(id)),
    removePlaylist: (id: number) => void run(() => window.appApi.playlists.remove(id))
  }
  return { playlists, selected, presentationId, name, errorMessage, setName, setPlaylistId, submit, actions }
}
