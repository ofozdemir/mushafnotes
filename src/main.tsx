import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { initPwaInstall } from './pwa/installPrompt'
import { initServiceWorkerUpdates } from './pwa/serviceWorker'
import './index.css'

initPwaInstall()
initServiceWorkerUpdates()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
