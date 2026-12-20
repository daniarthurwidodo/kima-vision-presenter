import { EditorForm } from './EditorForm'
import { useEditor } from './useEditor'

export function SlideEditor() {
  const { presentation, isOpen } = useEditor()

  if (!presentation) return null

  return (
    <>
      <div className="presentation-bar">
        <span className="typcn typcn-document-text" aria-hidden="true" />
        <h2>{presentation.title}</h2>
      </div>
      {isOpen && (
        <div id="editor" className="editor">
          <EditorForm key={presentation.id} presentation={presentation} />
        </div>
      )}
    </>
  )
}
