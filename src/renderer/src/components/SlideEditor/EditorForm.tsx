import { Button, Flex, TextArea, TextField } from '@radix-ui/themes'
import type { FormEvent } from 'react'
import type { Presentation } from '../../../../shared/api'
import { ConfirmButton } from '../../shared/ConfirmButton'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { usePresentationsStore } from '../../shared/presentationsStore'
import { buildPresentationInput } from './buildPresentationInput'
import { useDraft } from './useDraft'

export function EditorForm({ presentation }: { presentation: Presentation }) {
  const { save, remove } = usePresentationsStore.getState()
  const { form, setForm, discard } = useDraft(presentation)
  const errorMessage = usePresentationsStore((state) => state.errorMessage)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (await save(presentation.id, buildPresentationInput(form))) discard()
  }

  return (
    <form onSubmit={submit}>
      <Flex direction="column" gap="2">
        <TextField.Root
          aria-label="Title"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <TextArea
          aria-label="Slide text"
          placeholder={'Verse 1\nFirst slide\n\nSecond slide'}
          rows={8}
          value={form.body}
          onChange={(event) => setForm({ ...form, body: event.target.value })}
        />
        <ErrorMessage message={errorMessage} />
        <Flex justify="between">
          <ConfirmButton
            label="Delete presentation"
            confirmLabel="Confirm delete"
            onConfirm={() => void remove(presentation.id)}
          />
          <Button type="submit" size="1">Save</Button>
        </Flex>
      </Flex>
    </form>
  )
}
