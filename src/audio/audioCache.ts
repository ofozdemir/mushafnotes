import { db } from '../db/database'

const MAX_AUDIO_CLIPS = 200

const clipKey = (reciterId: string, verseKey: string) => `${reciterId}:${verseKey}`

export async function getCachedAudioClip(reciterId: string, verseKey: string) {
  try {
    const record = await db.audioClips.get(clipKey(reciterId, verseKey))
    return record?.blob
  } catch {
    return undefined
  }
}

export async function cacheAudioClip(reciterId: string, verseKey: string, blob: Blob) {
  try {
    const key = clipKey(reciterId, verseKey)
    await db.audioClips.put({ key, blob, updatedAt: Date.now() })
    const count = await db.audioClips.count()
    if (count > MAX_AUDIO_CLIPS) {
      const staleKeys = await db.audioClips
        .orderBy('updatedAt')
        .limit(count - MAX_AUDIO_CLIPS)
        .primaryKeys()
      if (staleKeys.length > 0) await db.audioClips.bulkDelete(staleKeys)
    }
  } catch {
    // Ses önbelleği yazılamasa da çevrimiçi oynatma devam eder.
  }
}
