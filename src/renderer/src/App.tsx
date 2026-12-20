import { Theme } from '@radix-ui/themes'
import { MotionConfig } from 'motion/react'
import { HashRouter, Navigate, Route, Routes } from 'react-router'
import { ROUTES } from '../../shared/routes'
import { AudienceScreen } from './screens/AudienceScreen/AudienceScreen'
import { OperatorScreen } from './screens/OperatorScreen/OperatorScreen'
import { StageScreen } from './screens/StageScreen/StageScreen'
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
        <Route path={ROUTES.audience} element={<AudienceScreen />} />
        <Route path={ROUTES.stage} element={<StageScreen />} />
        <Route path="*" element={<Navigate to={ROUTES.operator} replace />} />
      </Routes>
    </HashRouter>
  )
}
