import { create } from 'zustand'

export const THUMBNAIL_WIDTH = { min: 140, initial: 200, max: 360 }

interface ViewState {
  isEditorOpen: boolean
  isMediaOpen: boolean
  thumbnailWidth: number
  setEditorOpen: (isEditorOpen: boolean) => void
  toggleMedia: () => void
  setThumbnailWidth: (thumbnailWidth: number) => void
}

export const useViewStore = create<ViewState>()((set) => ({
  isEditorOpen: false,
  isMediaOpen: true,
  thumbnailWidth: THUMBNAIL_WIDTH.initial,
  setEditorOpen: (isEditorOpen) => set({ isEditorOpen }),
  toggleMedia: () => set(({ isMediaOpen }) => ({ isMediaOpen: !isMediaOpen })),
  setThumbnailWidth: (thumbnailWidth) => set({ thumbnailWidth })
}))
