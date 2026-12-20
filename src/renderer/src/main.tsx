import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@radix-ui/themes/styles.css'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import 'typicons.font/src/font/typicons.css'
import { App } from './App'
import './styles.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('#root element is missing')

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
)
