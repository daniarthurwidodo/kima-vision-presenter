import { Callout } from '@radix-ui/themes'

export function ErrorMessage({ message }: { message: string }) {
  if (!message) return null
  return (
    <Callout.Root color="red" size="1" role="alert">
      <Callout.Text>{message}</Callout.Text>
    </Callout.Root>
  )
}
