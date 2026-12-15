// PWA otomatik güncelleme: yeni Service Worker etkinleştiğinde sayfayı yeni sürüme geçirir.
// IndexedDB verilerine (notlar, yer imleri, okuma konumu) dokunulmaz.
export function initServiceWorkerUpdates(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return

  const hadController = Boolean(navigator.serviceWorker.controller)
  let reloading = false

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return
    reloading = true
    window.location.reload()
  })

  const updateRegistration = () => {
    if (!navigator.onLine) return
    navigator.serviceWorker
      .getRegistration()
      .then((registration) => {
        if (registration) return registration.update()
        return undefined
      })
      .catch(() => undefined)
  }

  // Uygulama açılışında kayıtlı Service Worker varsa güncellemeyi denetle.
  navigator.serviceWorker.ready
    .then((registration) => {
      if (navigator.onLine) return registration.update()
      return undefined
    })
    .catch(() => undefined)

  window.addEventListener('load', updateRegistration)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updateRegistration()
  })
  window.addEventListener('focus', updateRegistration)
}
