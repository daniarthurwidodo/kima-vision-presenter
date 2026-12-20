import '@radix-ui/themes/styles.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import 'typicons.font/src/font/typicons.css'
import { APP_THEME } from '../shared/theme'
import { useThemeStore } from '../shared/themeStore'
import '../shared/palette.css'
import './splash.css'

// Sets what Radix's <Theme> would set, so the splash uses the app palette without React.
const root = document.documentElement
root.classList.add('radix-themes', useThemeStore.getState().appearance)
root.dataset.isRootTheme = 'true'
root.dataset.hasBackground = 'true'
root.dataset.accentColor = APP_THEME.accentColor
root.dataset.grayColor = APP_THEME.grayColor
