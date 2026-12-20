import { Callout, Text } from '@radix-ui/themes'
import { motion } from 'motion/react'
import { FADE_IN } from '../../shared/fadeIn'
import { useAppInfo } from './useAppInfo'

export function AppInfoStatus() {
  const { appInfo, errorMessage } = useAppInfo()

  if (errorMessage) {
    return (
      <Callout.Root color="red" role="alert">
        <Callout.Text>{errorMessage}</Callout.Text>
      </Callout.Root>
    )
  }
  if (!appInfo) return <Text as="p">Loading…</Text>

  return (
    <Text asChild color="gray" size="1">
      <motion.p {...FADE_IN}>
        Electron {appInfo.electron}, SQLite {appInfo.sqlite}
      </motion.p>
    </Text>
  )
}
