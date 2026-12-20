import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const APPEARANCE = { LIGHT: 'light', DARK: 'dark' } as const
export type Appearance = (typeof APPEARANCE)[keyof typeof APPEARANCE]

const STORAGE_KEY = 'kima-theme'

interface ThemeState {
  appearance: Appearance
  toggleAppearance: () => void
}

// The saved value comes from disk, so anything other than "dark" means light.
function toAppearance(saved: unknown): Appearance {
  const appearance = (saved as Partial<ThemeState> | undefined)?.appearance
  return appearance === APPEARANCE.DARK ? APPEARANCE.DARK : APPEARANCE.LIGHT
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      appearance: APPEARANCE.LIGHT,
      toggleAppearance: () =>
        set(({ appearance }) => ({
          appearance: appearance === APPEARANCE.DARK ? APPEARANCE.LIGHT : APPEARANCE.DARK
        }))
    }),
    {
      name: STORAGE_KEY,
      merge: (saved, current) => ({ ...current, appearance: toAppearance(saved) })
    }
  )
)
