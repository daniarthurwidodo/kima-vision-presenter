import { AppHeader } from '../../components/AppHeader/AppHeader'
import { AppInfoStatus } from '../../components/AppInfoStatus/AppInfoStatus'
import { ClearControls } from '../../components/ClearControls/ClearControls'
import { LibraryPanel } from '../../components/LibraryPanel/LibraryPanel'
import { LivePreview } from '../../components/LivePreview/LivePreview'
import { MediaStrip } from '../../components/MediaStrip/MediaStrip'
import { OutputSelector } from '../../components/OutputSelector/OutputSelector'
import { PlaylistPanel } from '../../components/PlaylistPanel/PlaylistPanel'
import { SlideEditor } from '../../components/SlideEditor/SlideEditor'
import { SlideGrid } from '../../components/SlideGrid/SlideGrid'
import './operatorScreen.css'
import { useShortcuts } from './useShortcuts'

export function OperatorScreen() {
  useShortcuts()

  return (
    <div className="operator">
      <div className="operator-header">
        <AppHeader />
      </div>
      <aside className="operator-left">
        <LibraryPanel />
        <PlaylistPanel />
      </aside>
      <main className="operator-center">
        <SlideEditor />
        <SlideGrid />
      </main>
      <aside className="operator-right">
        <LivePreview />
        <ClearControls />
        <OutputSelector />
      </aside>
      <div className="operator-bottom">
        <MediaStrip />
      </div>
      <footer className="operator-footer">
        <AppInfoStatus />
      </footer>
    </div>
  )
}
