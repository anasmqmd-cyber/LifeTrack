import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { applyAccent, applyTheme, getAccent, getThemePref, watchSystemTheme } from './lib/theme'
import './index.css'

applyTheme(getThemePref())
applyAccent(getAccent())
watchSystemTheme()

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
