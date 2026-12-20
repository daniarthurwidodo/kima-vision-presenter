import { Checkbox, Flex, Text } from '@radix-ui/themes'
import { OUTPUT_ROLES } from '../../../../shared/api'
import { ErrorMessage } from '../../shared/ErrorMessage'
import { useDisplays } from './useDisplays'

const ROLES = [
  { role: OUTPUT_ROLES.audience, title: 'Audience' },
  { role: OUTPUT_ROLES.stage, title: 'Stage' }
]

export function OutputSelector() {
  const { displays, errorMessage, setOutput } = useDisplays()

  return (
    <section id="outputs" aria-label="Outputs" className="screens">
      <h2 className="panel-title">Screens</h2>
      {ROLES.map(({ role, title }) => (
        <fieldset key={role} id={`outputs-${role}`} className="screen-role">
          <legend>{title}</legend>
          {displays.map(({ id, label, isOperatorDisplay, outputs }) => (
            <Text as="label" size="1" key={id}>
              <Flex gap="2" align="center">
                <Checkbox
                  checked={outputs[role]}
                  onCheckedChange={(checked) => void setOutput(role, id, checked === true)}
                />
                <span className="screen-dot" data-on={outputs[role]} aria-hidden="true" />
                {label}
                {isOperatorDisplay ? ' (this screen, opens in a window)' : ''}
              </Flex>
            </Text>
          ))}
        </fieldset>
      ))}
      <ErrorMessage message={errorMessage} />
    </section>
  )
}
