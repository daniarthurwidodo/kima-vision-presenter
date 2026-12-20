import { useSelectedPresentation } from '../../shared/presentationsStore'
import { useViewStore } from '../../shared/viewStore'

export function useEditor() {
  const presentation = useSelectedPresentation()
  const isOpen = useViewStore((state) => state.isEditorOpen)
  return { presentation, isOpen }
}
