import { Button, Flex, Heading } from '@radix-ui/themes'
import { useState } from 'react'
import { useSelectedPresentation } from '../../shared/presentationsStore'
import { EditorForm } from './EditorForm'

export function SlideEditor() {
  const presentation = useSelectedPresentation()
  const [isOpen, setIsOpen] = useState(false)

  if (!presentation) return null

  return (
    <Flex direction="column" gap="2">
      <Flex justify="between" align="center" gap="2">
        <Heading as="h2" size="3">{presentation.title}</Heading>
        <Button size="1" variant="soft" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
          Edit text
        </Button>
      </Flex>
      {isOpen && <EditorForm key={presentation.id} presentation={presentation} />}
    </Flex>
  )
}
