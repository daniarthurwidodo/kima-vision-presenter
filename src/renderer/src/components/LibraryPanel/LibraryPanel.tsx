import { Button, Flex, Heading, TextField } from '@radix-ui/themes'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { useLibrary } from './useLibrary'

export function LibraryPanel() {
  const { isLoaded, presentations, selectedId, errorMessage, title, setTitle, select, submit } = useLibrary()

  return (
    <Flex asChild direction="column" gap="2">
      <section aria-label="Library">
        <Heading as="h2" size="2">Library</Heading>
        <form onSubmit={submit}>
          <Flex gap="2">
            <TextField.Root
              aria-label="New presentation title"
              placeholder="New presentation"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              style={{ flex: 1, minWidth: 0 }}
            />
            <Button type="submit" aria-label="Add presentation">+</Button>
          </Flex>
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
                {presentation.title}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </Flex>
  )
}
