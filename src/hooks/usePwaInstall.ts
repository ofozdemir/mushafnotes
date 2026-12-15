import { useEffect, useSyncExternalStore } from 'react'
import {
  dismissPwaInstall,
  getPwaInstallSnapshot,
  promptPwaInstall,
  refreshPwaInstallState,
  subscribePwaInstall,
} from '../pwa/installPrompt'

export function usePwaInstall() {
  const state = useSyncExternalStore(
    subscribePwaInstall,
    getPwaInstallSnapshot,
    getPwaInstallSnapshot,
  )

  useEffect(() => {
    void refreshPwaInstallState()
  }, [])

  return {
    ...state,
    install: promptPwaInstall,
    dismiss: dismissPwaInstall,
  }
}
