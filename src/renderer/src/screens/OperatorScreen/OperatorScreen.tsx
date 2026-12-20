import { AppInfoStatus } from '../../components/AppInfoStatus/AppInfoStatus'
import { ClearControls } from '../../components/ClearControls/ClearControls'
import { LibraryPanel } from '../../components/LibraryPanel/LibraryPanel'
import { LivePreview } from '../../components/LivePreview/LivePreview'
import { MediaStrip } from '../../components/MediaStrip/MediaStrip'
import { OutputSelector } from '../../components/OutputSelector/OutputSelector'
import { PlaylistPanel } from '../../components/PlaylistPanel/PlaylistPanel'
import { SlideEditor } from '../../components/SlideEditor/SlideEditor'
import { SlideGrid } from '../../components/SlideGrid/SlideGrid'
import { SlideSizeSlider } from '../../components/SlideSizeSlider/SlideSizeSlider'
import { Toolbar } from '../../components/Toolbar/Toolbar'
import './operatorScreen.css'
import { useShortcuts } from './useShortcuts'

export function OperatorScreen() {
  useShortcuts()

  return (
    <div className="operator">
      <Toolbar />
      <aside className="operator-left">
        <LibraryPanel />
        <PlaylistPanel />
      </aside>
      <main className="operator-center">
        <SlideEditor />
        <SlideGrid />
        <SlideSizeSlider />
      </main>
      <aside className="operator-right">
        <div className="preview-row">
          <LivePreview />
          <ClearControls />
        </div>
        <OutputSelector />
        <footer className="status">
          <AppInfoStatus />
        </footer>
      </aside>
      <MediaStrip />
    </div>
  )
}
