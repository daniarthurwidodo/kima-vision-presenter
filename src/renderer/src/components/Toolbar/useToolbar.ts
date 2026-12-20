import { useSelectedPresentation } from '../../shared/presentationsStore'
import { useViewStore } from '../../shared/viewStore'

export function useToolbar() {
  const hasPresentation = Boolean(useSelectedPresentation())
  const isEditorOpen = useViewStore((state) => state.isEditorOpen)
  const isMediaOpen = useViewStore((state) => state.isMediaOpen)
  const { setEditorOpen, toggleMedia } = useViewStore.getState()

  return { hasPresentation, isEditing: hasPresentation && isEditorOpen, isMediaOpen, setEditorOpen, toggleMedia }
}
