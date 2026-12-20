import { Checkbox, Flex, Heading, Text } from '@radix-ui/themes'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { useDisplays } from './useDisplays'

export function OutputSelector() {
  const { displays, errorMessage, setOutput } = useDisplays()

  return (
    <Flex asChild direction="column" gap="2">
      <section aria-label="Outputs">
        <Heading as="h2" size="2">Outputs</Heading>
        {displays.map(({ id, label, isOperatorDisplay, isOutput }) => (
          <Text as="label" size="2" key={id}>
            <Flex gap="2" align="center">
              <Checkbox checked={isOutput} onCheckedChange={(checked) => void setOutput(id, checked === true)} />
              {label}
              {isOperatorDisplay ? ' (this screen, opens in a window)' : ''}
            </Flex>
          </Text>
        ))}
        <ErrorMessage message={errorMessage} />
      </section>
    </Flex>
  )
}
