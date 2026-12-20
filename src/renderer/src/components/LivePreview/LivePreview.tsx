import { Flex, Heading } from '@radix-ui/themes'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { SlideCanvas } from '../../shared/SlideCanvas'
import { useLivePreview } from './useLivePreview'

export function LivePreview() {
  const { live, errorMessage } = useLivePreview()

  return (
    <Flex asChild direction="column" gap="2">
      <section aria-label="Live preview">
        <Heading as="h2" size="2">Live preview</Heading>
        <SlideCanvas text={live.text?.content} background={live.background} />
        <ErrorMessage message={errorMessage} />
      </section>
    </Flex>
  )
}
