import { APPEARANCE, useThemeStore } from './themeStore'

export function useTheme() {
  const appearance = useThemeStore((state) => state.appearance)
  const toggleAppearance = useThemeStore((state) => state.toggleAppearance)

  return { appearance, isDark: appearance === APPEARANCE.DARK, toggleAppearance }
}
