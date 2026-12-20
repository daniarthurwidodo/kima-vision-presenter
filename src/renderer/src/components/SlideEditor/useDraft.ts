import type { Presentation, PresentationInput } from '../../../../shared/api'
import { useDraftsStore } from './draftsStore'

export function useDraft({ id, title, body }: Presentation) {
  const draft = useDraftsStore((state) => state.drafts[id])
  const write = (next: PresentationInput | undefined) =>
    useDraftsStore.setState(({ drafts }) => ({ drafts: { ...drafts, [id]: next } }))

  return { form: draft ?? { title, body }, setForm: write, discard: () => write(undefined) }
}
