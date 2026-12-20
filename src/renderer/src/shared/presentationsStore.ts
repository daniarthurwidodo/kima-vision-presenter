import { create } from 'zustand'
import type { Presentation, PresentationInput } from '../../../shared/api'
import { attempt } from './attempt'

interface PresentationsState {
  presentations: Presentation[]
  selectedId: number | null
  isLoaded: boolean
  errorMessage: string
  select: (id: number) => void
  load: () => Promise<boolean>
  add: (title: string) => Promise<boolean>
  save: (id: number, input: PresentationInput) => Promise<boolean>
  remove: (id: number) => Promise<boolean>
}

export const usePresentationsStore = create<PresentationsState>()((set) => {
  const run = (action: () => Promise<void>) => attempt((errorMessage) => set({ errorMessage }), action)
  const refresh = async () => set({ presentations: await window.appApi.presentations.list(), isLoaded: true })

  return {
    presentations: [],
    selectedId: null,
    isLoaded: false,
    errorMessage: '',
    select: (selectedId) => set({ selectedId, errorMessage: '' }),
    load: () => run(refresh),
    add: (title) =>
      run(async () => {
        const created = await window.appApi.presentations.create({ title })
        await refresh()
        set({ selectedId: created.id })
      }),
    save: (id, input) =>
      run(async () => {
        await window.appApi.presentations.update(id, input)
        await refresh()
      }),
    remove: (id) =>
      run(async () => {
        await window.appApi.presentations.remove(id)
        set({ selectedId: null })
        await refresh()
      })
  }
})

export const useSelectedPresentation = () =>
  usePresentationsStore((state) => state.presentations.find(({ id }) => id === state.selectedId))
