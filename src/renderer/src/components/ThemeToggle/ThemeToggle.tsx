import { IconButton } from '@radix-ui/themes'
import { useTheme } from '../../shared/useTheme'

export function ThemeToggle() {
  const { isDark, toggleAppearance } = useTheme()
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  const icon = isDark ? 'typcn-weather-sunny' : 'typcn-weather-night'

  return (
    <IconButton variant="soft" size="2" aria-label={label} title={label} onClick={toggleAppearance}>
      <span className={`typcn ${icon}`} aria-hidden="true" />
    </IconButton>
  )
}
