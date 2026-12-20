import { Container, Theme } from '@radix-ui/themes'
import { MotionConfig } from 'motion/react'
import { AppHeader } from './components/AppHeader/AppHeader'
import { AppInfoStatus } from './components/AppInfoStatus/AppInfoStatus'
import { APP_THEME } from './shared/theme'
import { useTheme } from './shared/useTheme'

export function App() {
  const { appearance } = useTheme()

  return (
    <Theme {...APP_THEME} appearance={appearance}>
      <MotionConfig reducedMotion="user">
        <Container asChild size="2" p="5">
          <main>
            <AppHeader />
            <AppInfoStatus />
          </main>
        </Container>
      </MotionConfig>
    </Theme>
  )
}
