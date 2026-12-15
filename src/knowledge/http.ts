export function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine
}

export async function fetchJson<T>(url: string, timeoutMs = 9000): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return (await response.json()) as T
  } finally {
    window.clearTimeout(timer)
  }
}
