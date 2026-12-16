import type { LastRead } from '../lib/lastRead'

export type SyncChangeSource = 'local' | 'remote'

export interface SyncChangeDetail {
  lastRead?: LastRead | null
}

type SyncChangeListener = (source: SyncChangeSource, detail?: SyncChangeDetail) => void

const listeners = new Set<SyncChangeListener>()

function emit(source: SyncChangeSource, detail?: SyncChangeDetail) {
  for (const listener of listeners) listener(source, detail)
}

export function notifyLocalChange() {
  emit('local')
}

export function notifyRemoteSync(detail?: SyncChangeDetail) {
  emit('remote', detail)
}

export function subscribeSyncChanges(listener: SyncChangeListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
