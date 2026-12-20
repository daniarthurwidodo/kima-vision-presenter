import { Theme } from '@radix-ui/themes'
import { MotionConfig } from 'motion/react'
import { HomeScreen } from './screens/HomeScreen/HomeScreen'
import { APP_THEME } from './shared/theme'
import { useTheme } from './shared/useTheme'

export function App() {
  const { appearance } = useTheme()

  return (
    <Theme {...APP_THEME} appearance={appearance}>
      <MotionConfig reducedMotion="user">
        <HomeScreen />
      </MotionConfig>
    </Theme>
  )
}
