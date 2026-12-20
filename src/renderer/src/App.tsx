import { Theme } from '@radix-ui/themes'
import { MotionConfig } from 'motion/react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { ROUTES } from '../../shared/routes'
import { OperatorScreen } from './screens/OperatorScreen/OperatorScreen'
import { OutputScreen } from './screens/OutputScreen/OutputScreen'
import { APP_THEME } from './shared/theme'
import { useTheme } from './shared/useTheme'

function Operator() {
  const { appearance } = useTheme()

  return (
    <Theme {...APP_THEME} appearance={appearance}>
      <MotionConfig reducedMotion="user">
        <OperatorScreen />
      </MotionConfig>
    </Theme>
  )
}

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path={ROUTES.operator} element={<Operator />} />
        <Route path={ROUTES.output} element={<OutputScreen />} />
        <Route path="*" element={<Navigate to={ROUTES.operator} replace />} />
      </Routes>
    </HashRouter>
  )
}
