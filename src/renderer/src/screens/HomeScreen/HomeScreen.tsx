import { Container } from '@radix-ui/themes'
import { AppHeader } from '../../components/AppHeader/AppHeader'
import { AppInfoStatus } from '../../components/AppInfoStatus/AppInfoStatus'

export function HomeScreen() {
  return (
    <Container asChild size="2" p="5">
      <main>
        <AppHeader />
        <AppInfoStatus />
      </main>
    </Container>
  )
}
