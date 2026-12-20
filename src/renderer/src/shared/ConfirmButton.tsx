import { Button } from '@radix-ui/themes'
import { useState } from 'react'

interface ConfirmButtonProps {
  label: string
  confirmLabel: string
  onConfirm: () => void
  ariaLabel?: string
  confirmAriaLabel?: string
}

// Asks twice in place; a dialog would need a looser Content Security Policy.
export function ConfirmButton({ label, confirmLabel, onConfirm, ariaLabel, confirmAriaLabel }: ConfirmButtonProps) {
  const [isAsking, setIsAsking] = useState(false)

  return (
    <Button
      type="button"
      aria-label={isAsking ? confirmAriaLabel : ariaLabel}
      size="1"
      color="red"
      variant={isAsking ? 'solid' : 'soft'}
      // The second click of a double click, or a held Enter, must not confirm.
      onClick={(event) => event.detail <= 1 && (isAsking ? onConfirm() : setIsAsking(true))}
      onKeyDown={(event) => event.repeat && event.preventDefault()}
      onBlur={() => setIsAsking(false)}
    >
      {isAsking ? confirmLabel : label}
    </Button>
  )
}
