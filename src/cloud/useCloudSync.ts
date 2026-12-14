import { useEffect, useState } from 'react'
import {
  getCloudSyncState,
  initCloudSync,
  signInToGoogle,
  signOutFromGoogle,
  subscribeCloudSync,
  syncNow,
} from './syncEngine'

export function useCloudSync() {
  const [state, setState] = useState(getCloudSyncState)

  useEffect(() => {
    initCloudSync()
    setState(getCloudSyncState())
    return subscribeCloudSync(setState)
  }, [])

  return {
    ...state,
    signIn: signInToGoogle,
    signOut: signOutFromGoogle,
    syncNow,
  }
}
