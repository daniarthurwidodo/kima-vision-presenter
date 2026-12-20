import { ToolbarButton } from '../../shared/ToolbarButton'
import { useTheme } from '../../shared/useTheme'

export function ThemeToggle() {
  const { isDark, toggleAppearance } = useTheme()
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  const icon = isDark ? 'typcn-weather-sunny' : 'typcn-weather-night'

  return <ToolbarButton icon={icon} label="Theme" aria-label={label} title={label} onClick={toggleAppearance} />
}
