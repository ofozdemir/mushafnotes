import { Download, Share, Smartphone } from 'lucide-react'
import { usePwaInstall } from '../hooks/usePwaInstall'

export function PwaInstallCard() {
  const { visible, canPrompt, ios, install, dismiss } = usePwaInstall()

  if (!visible) return null

  const showAndroidButton = canPrompt
  const showIosGuide = !canPrompt && ios

  return (
    <div
      className="rounded-xl border border-gold-400/30 bg-parchment-50 p-3"
      data-pwa-install-card=""
    >
      <div className="flex items-start gap-2.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-soft text-emerald-deep">
          {showIosGuide ? (
            <Share className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Smartphone className="h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink-950">Uygulamayı cihazına yükle</p>
          {showAndroidButton ? (
            <>
              <p className="mt-0.5 text-[0.66rem] font-semibold leading-4 text-ink-500">
                Kur'an Defteri'ni uygulama gibi aç, çevrimdışı oku ve not al.
              </p>
              <button
                type="button"
                onClick={() => void install()}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-deep px-3 py-2 text-[0.7rem] font-bold text-cream transition hover:bg-emerald-mid"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Uygulamayı Cihaza Yükle
              </button>
            </>
          ) : showIosGuide ? (
            <>
              <p className="mt-0.5 text-[0.66rem] font-semibold leading-4 text-ink-500">
                Safari'de <strong className="font-bold text-ink-900">Paylaş (↑)</strong>{' '}
                düğmesine dokunun ve{' '}
                <strong className="font-bold text-ink-900">Ana Ekrana Ekle</strong>'yi seçin.
              </p>
              <button
                type="button"
                onClick={dismiss}
                className="mt-2.5 w-full rounded-full border border-emerald-deep/20 bg-cream px-3 py-2 text-[0.7rem] font-bold text-emerald-deep transition hover:border-gold-400"
              >
                Kapat / Bir daha gösterme
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
