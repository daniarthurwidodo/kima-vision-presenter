import { motion } from 'motion/react'
import { FADE_IN } from '../../shared/fadeIn'
import { ToolbarButton } from '../../shared/ToolbarButton'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'
import { useToolbar } from './useToolbar'

export function Toolbar() {
  const { hasPresentation, isEditing, isMediaOpen, setEditorOpen, toggleMedia } = useToolbar()

  return (
    <motion.header {...FADE_IN} id="toolbar" className="operator-toolbar">
      <h1>Kima Vision Presenter</h1>
      <div className="toolbar-group">
        <ToolbarButton icon="typcn-media-play" label="Show" aria-pressed={!isEditing} onClick={() => setEditorOpen(false)} />
        <ToolbarButton
          icon="typcn-pencil"
          label="Edit"
          aria-label="Edit text"
          aria-pressed={isEditing}
          disabled={!hasPresentation}
          onClick={() => setEditorOpen(!isEditing)}
        />
      </div>
      <div className="toolbar-group">
        <ToolbarButton icon="typcn-image" label="Media" aria-pressed={isMediaOpen} onClick={toggleMedia} />
        <ThemeToggle />
      </div>
    </motion.header>
  )
}
