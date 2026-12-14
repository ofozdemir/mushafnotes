import type { CloudBackup } from './backup'

export const BACKUP_FILE_NAME = 'mushafnotes-backup.json'

const DRIVE_API = 'https://www.googleapis.com/drive/v3/files'
const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3/files'

export class DriveUnauthorizedError extends Error {
  constructor() {
    super('Google Drive yetkisi geçersiz veya süresi dolmuş.')
    this.name = 'DriveUnauthorizedError'
  }
}

export interface DriveBackupFile {
  id: string
  modifiedTime?: string
}

async function driveRequest(
  accessToken: string,
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${accessToken}`)
  const response = await fetch(url, { ...init, headers })
  if (response.status === 401) throw new DriveUnauthorizedError()
  if (!response.ok) {
    let detail = ''
    try {
      const payload = (await response.json()) as { error?: { message?: string } }
      detail = payload.error?.message ?? ''
    } catch {
      // Gövde JSON değilse ayrıntı atlanır.
    }
    throw new Error(detail || `Google Drive isteği başarısız oldu (${response.status}).`)
  }
  return response
}

export async function findBackupFile(
  accessToken: string,
): Promise<DriveBackupFile | null> {
  const params = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name = '${BACKUP_FILE_NAME}' and trashed = false`,
    fields: 'files(id,name,modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: '10',
  })
  const response = await driveRequest(accessToken, `${DRIVE_API}?${params.toString()}`)
  const payload = (await response.json()) as { files?: DriveBackupFile[] }
  return payload.files?.[0] ?? null
}

export async function downloadBackup(
  accessToken: string,
  fileId: string,
): Promise<unknown | null> {
  const response = await fetch(`${DRIVE_API}/${encodeURIComponent(fileId)}?alt=media`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (response.status === 401) throw new DriveUnauthorizedError()
  if (response.status === 404 || response.status === 410) return null
  if (!response.ok) {
    throw new Error(`Google Drive yedeği indirilemedi (${response.status}).`)
  }
  try {
    return await response.json()
  } catch {
    return null
  }
}

export async function createBackupFile(accessToken: string): Promise<string> {
  const response = await driveRequest(accessToken, `${DRIVE_API}?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: BACKUP_FILE_NAME,
      mimeType: 'application/json',
      parents: ['appDataFolder'],
    }),
  })
  const payload = (await response.json()) as { id?: string }
  if (!payload.id) throw new Error('Google Drive yedek dosyası oluşturulamadı.')
  return payload.id
}

export async function uploadBackup(
  accessToken: string,
  fileId: string,
  backup: CloudBackup,
): Promise<void> {
  await driveRequest(
    accessToken,
    `${DRIVE_UPLOAD_API}/${encodeURIComponent(fileId)}?uploadType=media&fields=id,modifiedTime`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(backup),
    },
  )
}
