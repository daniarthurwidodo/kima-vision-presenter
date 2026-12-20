import { Flex, Heading } from '@radix-ui/themes'
import { motion } from 'motion/react'
import { FADE_IN } from '../../shared/fadeIn'
import { ThemeToggle } from '../ThemeToggle/ThemeToggle'

export function AppHeader() {
  return (
    <Flex asChild justify="between" align="center" gap="3" mb="3">
      <motion.header {...FADE_IN}>
        <Heading as="h1" size="7">
          <span className="typcn typcn-device-desktop" aria-hidden="true" /> Kima Vision Presenter
        </Heading>
        <ThemeToggle />
      </motion.header>
    </Flex>
  )
}
