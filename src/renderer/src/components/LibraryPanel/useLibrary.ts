import { useEffect, useState, type FormEvent } from 'react'
import { usePresentationsStore } from '../../shared/presentationsStore'

export function useLibrary() {
  const presentations = usePresentationsStore((state) => state.presentations)
  const selectedId = usePresentationsStore((state) => state.selectedId)
  const errorMessage = usePresentationsStore((state) => state.errorMessage)
  const isLoaded = usePresentationsStore((state) => state.isLoaded)
  const { load, select, add } = usePresentationsStore.getState()
  const [title, setTitle] = useState('')

  useEffect(() => {
    void load()
  }, [load])

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await add(title.trim())) setTitle('')
  }

  return { isLoaded, presentations, selectedId, errorMessage, title, setTitle, select, submit }
}
