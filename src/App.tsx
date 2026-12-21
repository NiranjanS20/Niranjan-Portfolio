import { lazy, Suspense, useCallback, useEffect, useRef } from 'react'
import { BackgroundLayer } from '@/components/background/BackgroundLayer'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { GlassCard } from '@/components/common/GlassCard'
import { Navbar } from '@/components/layout/Navbar'
import { useBearVisibility } from '@/hooks/useBearVisibility'
import { useSound } from '@/hooks/useSound'
import { useTheme } from '@/hooks/useTheme'
import { stopBearLines, triggerBearLine } from '@/hooks/useVoice'
import { GITHUB_DATA } from '@/lib/portfolioData'
import { About } from '@/sections/About'
import { Hero } from '@/sections/Hero'

const loadImpact = () => import('@/sections/Impact')
const loadExperience = () => import('@/sections/Experience')
const loadProjects = () => import('@/sections/Projects')
const loadSkills = () => import('@/sections/Skills')
const loadGitHub = () => import('@/sections/GitHub')
const loadLeadership = () => import('@/sections/Leadership')
const loadEducation = () => import('@/sections/Education')
const loadFreeKickGame = () => import('@/components/game/FreeKickGame')
const loadContact = () => import('@/sections/Contact')

const Impact = lazy(() => loadImpact().then((m) => ({ default: m.Impact })))
const Experience = lazy(() =>
  loadExperience().then((m) => ({ default: m.Experience })),
)
const Projects = lazy(() =>
  loadProjects().then((m) => ({ default: m.Projects })),
)
const Skills = lazy(() => loadSkills().then((m) => ({ default: m.Skills })))
const GitHub = lazy(() => loadGitHub().then((m) => ({ default: m.GitHub })))
const Leadership = lazy(() =>
  loadLeadership().then((m) => ({ default: m.Leadership })),
)
const Education = lazy(() =>
  loadEducation().then((m) => ({ default: m.Education })),
)
const FreeKickGame = lazy(() =>
  loadFreeKickGame().then((m) => ({
    default: m.FreeKickGame,
  })),
)
const Contact = lazy(() => loadContact().then((m) => ({ default: m.Contact })))
const Polly = lazy(() =>
  import('@/components/companion/Polly').then((m) => ({
    default: m.Polly,
  })),
)

const VALID_SECTION_IDS = new Set([
  'top',
  'main-content',
  'about',
  'impact',
  'experience',
  'projects',
  'skills',
  'github',
  'leadership',
  'education',
  'top-bin',
  'contact',
])

const HIDE_BEAR_DELAY_MS = 2_000

function SectionSpacer({ minHeightClass }: { minHeightClass: string }) {
  return <div aria-hidden="true" className={`w-full ${minHeightClass}`} />
}

function GitHubFallback() {
  return (
    <section
      id="github"
      aria-label="GitHub profile"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <GlassCard className="p-6 text-center">
        <a
          href={GITHUB_DATA.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold underline-offset-4 hover:underline"
          style={{ color: 'var(--theme-accent)' }}
        >
          {GITHUB_DATA.fallbackLabel}
        </a>
      </GlassCard>
    </section>
  )
}

export function App() {
  const { mode, setMode, activeTheme } = useTheme()
  const { enabled: soundEnabled, toggle: toggleSound } = useSound()
  const { visible: bearVisible, setVisible: setBearVisible } =
    useBearVisibility()
  const hideBearTimerRef = useRef<number | null>(null)
  const backBearTimerRef = useRef<number | null>(null)

  const handleToggleSound = useCallback(() => {
    const nextEnabled = !soundEnabled
    toggleSound()
    if (nextEnabled) {
      window.setTimeout(() => {
        void triggerBearLine('hello')
      }, 20)
    }
  }, [soundEnabled, toggleSound])

  const handleToggleBear = useCallback(() => {
    if (hideBearTimerRef.current !== null) {
      window.clearTimeout(hideBearTimerRef.current)
      hideBearTimerRef.current = null
    }
    if (backBearTimerRef.current !== null) {
      window.clearTimeout(backBearTimerRef.current)
      backBearTimerRef.current = null
    }

    if (bearVisible) {
      if (soundEnabled) {
        void triggerBearLine('bye', { allowWhileHiding: true })
        hideBearTimerRef.current = window.setTimeout(() => {
          hideBearTimerRef.current = null
          void stopBearLines()
          setBearVisible(false)
        }, HIDE_BEAR_DELAY_MS)
      } else {
        void stopBearLines()
        setBearVisible(false)
      }
      return
    }

    setBearVisible(true)
    if (soundEnabled) {
      backBearTimerRef.current = window.setTimeout(() => {
        backBearTimerRef.current = null
        void triggerBearLine('back')
      }, 80)
    }
  }, [bearVisible, soundEnabled, setBearVisible])

  useEffect(() => {
    return () => {
      if (hideBearTimerRef.current !== null) {
        window.clearTimeout(hideBearTimerRef.current)
      }
      if (backBearTimerRef.current !== null) {
        window.clearTimeout(backBearTimerRef.current)
      }
    }
  }, [])

  // Prefetch lazy sections on browser idle so scrolling never waits for chunks
  useEffect(() => {
    const prefetchAll = () => {
      void loadImpact()
      void loadExperience()
      void loadProjects()
      void loadSkills()
      void loadGitHub()
      void loadLeadership()
      void loadEducation()
      void loadFreeKickGame()
      void loadContact()
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(prefetchAll, { timeout: 1200 })
      return () => window.cancelIdleCallback(idleId)
    }

    const timerId = window.setTimeout(prefetchAll, 600)
    return () => window.clearTimeout(timerId)
  }, [])

  // Quietly fall back to top if the URL hash points to a non-existent section
  useEffect(() => {
    const checkHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '')
      if (!rawHash) {
        return
      }
      if (!VALID_SECTION_IDS.has(rawHash) && !document.getElementById(rawHash)) {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }

    checkHash()
    window.addEventListener('hashchange', checkHash)
    return () => window.removeEventListener('hashchange', checkHash)
  }, [])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg"
        style={{
          backgroundColor: 'var(--theme-accent)',
          color: 'var(--theme-accent-foreground)',
        }}
      >
        Skip to content
      </a>

      <BackgroundLayer activeTheme={activeTheme} />
      <Navbar
        mode={mode}
        activeTheme={activeTheme}
        setMode={setMode}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        bearVisible={bearVisible}
        onToggleBear={handleToggleBear}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 min-h-screen min-h-dvh overflow-x-clip pb-44 focus:outline-none sm:pb-48"
        style={{ color: 'var(--theme-text-primary)' }}
      >
        <Hero />
        <About />

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[320px]" />}>
          <Impact />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[640px]" />}>
          <Experience />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[720px]" />}>
          <Projects />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[480px]" />}>
          <Skills />
        </Suspense>

        <ErrorBoundary fallback={<GitHubFallback />}>
          <Suspense fallback={<SectionSpacer minHeightClass="min-h-[640px]" />}>
            <GitHub />
          </Suspense>
        </ErrorBoundary>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[340px]" />}>
          <Leadership />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[260px]" />}>
          <Education />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[620px]" />}>
          <FreeKickGame soundEnabled={soundEnabled} />
        </Suspense>

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[560px]" />}>
          <Contact />
        </Suspense>
      </main>

      {bearVisible && (
        <Suspense fallback={null}>
          <Polly soundEnabled={soundEnabled} />
        </Suspense>
      )}
    </>
  )
}

export default App
