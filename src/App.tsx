import { useEffect } from 'react'
import { AboutSection } from './components/AboutSection'
import { FeatureGrid } from './components/FeatureGrid'
import { Hero } from './components/Hero'
import { HowItWorks } from './components/HowItWorks'
import { SiteFooter } from './components/SiteFooter'
import { SiteHeader } from './components/SiteHeader'
import { SplashScreen } from './components/SplashScreen'
import { useAppReady } from './hooks/useAppReady'
import { isReaderPath } from './lib/readerRoute'
import { PrayerTimesProvider } from './prayer/PrayerTimesProvider'
import { ReaderApp } from './reader/ReaderApp'

export function App() {
  const { phase, showSplash } = useAppReady()
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  const isReader =
    isReaderPath(window.location.pathname, window.location.search) ||
    (standalone && (window.location.pathname === '/' || window.location.pathname === ''))

  useEffect(() => {
    if (phase !== 'visible') return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [phase])

  if (isReader) {
    return (
      <>
        <PrayerTimesProvider>
          <ReaderApp />
        </PrayerTimesProvider>
        {showSplash && <SplashScreen leaving={phase === 'leaving'} />}
      </>
    )
  }

  return (
    <>
      <a className="skip-link" href="#icerik">
        İçeriğe geç
      </a>

      <SiteHeader />

      <main id="icerik">
        <Hero />
        <FeatureGrid />
        <HowItWorks />
        <AboutSection />
      </main>

      <SiteFooter />

      {showSplash && <SplashScreen leaving={phase === 'leaving'} />}
    </>
  )
}
