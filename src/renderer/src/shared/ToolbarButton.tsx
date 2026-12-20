import type { ButtonHTMLAttributes } from 'react'

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: string
  label: string
}

// Icon over a small caption, as in the reference toolbar.
export function ToolbarButton({ icon, label, ...buttonProps }: ToolbarButtonProps) {
  return (
    <button type="button" className="toolbar-button" {...buttonProps}>
      <span className={`toolbar-icon typcn ${icon}`} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}
