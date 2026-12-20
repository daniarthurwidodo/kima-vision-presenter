import { Checkbox, Flex, Text } from '@radix-ui/themes'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { useDisplays } from './useDisplays'

export function OutputSelector() {
  const { displays, errorMessage, setOutput } = useDisplays()

  return (
    <section aria-label="Outputs" className="screens">
      <h2 className="panel-title">Screens</h2>
      {displays.map(({ id, label, isOperatorDisplay, isOutput }) => (
        <Text as="label" size="1" key={id}>
          <Flex gap="2" align="center">
            <Checkbox checked={isOutput} onCheckedChange={(checked) => void setOutput(id, checked === true)} />
            <span className="screen-dot" data-on={isOutput} aria-hidden="true" />
            {label}
            {isOperatorDisplay ? ' (this screen, opens in a window)' : ''}
          </Flex>
        </Text>
      ))}
      <ErrorMessage message={errorMessage} />
    </section>
  )
}
