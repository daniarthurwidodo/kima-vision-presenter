import { IconButton, TextField } from '@radix-ui/themes'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { useLibrary } from './useLibrary'

export function LibraryPanel() {
  const { isLoaded, presentations, selectedId, errorMessage, title, setTitle, select, submit } = useLibrary()

  return (
    <section id="library" aria-label="Library" className="panel">
      <h2 className="panel-title">Library</h2>
      <form onSubmit={submit} className="panel-form">
        <TextField.Root
          size="1"
          aria-label="New presentation title"
          placeholder="New presentation"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <IconButton type="submit" size="1" variant="ghost" color="gray" aria-label="Add presentation">
          <span className="typcn typcn-plus" aria-hidden="true" />
        </IconButton>
      </form>
      <ErrorMessage message={errorMessage} />
      {!isLoaded && !errorMessage && <p className="hint">Loading…</p>}
      {isLoaded && presentations.length === 0 && <p className="hint">Create a presentation to begin.</p>}
      <ul className="list">
        {presentations.map((presentation) => (
          <li key={presentation.id}>
            <button
              type="button"
              className="list-item"
              aria-current={presentation.id === selectedId}
              onClick={() => select(presentation.id)}
            >
              <span className="library-icon typcn typcn-document-text" aria-hidden="true" />
              {presentation.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
