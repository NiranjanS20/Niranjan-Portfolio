import { lazy, Suspense, useEffect } from 'react'
import { BackgroundLayer } from '@/components/background/BackgroundLayer'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { GlassCard } from '@/components/common/GlassCard'
import { Navbar } from '@/components/layout/Navbar'
import { useTheme } from '@/hooks/useTheme'
import { GITHUB_DATA } from '@/lib/portfolioData'
import { About } from '@/sections/About'
import { Hero } from '@/sections/Hero'

const Impact = lazy(() =>
  import('@/sections/Impact').then((m) => ({ default: m.Impact })),
)
const Experience = lazy(() =>
  import('@/sections/Experience').then((m) => ({ default: m.Experience })),
)
const Projects = lazy(() =>
  import('@/sections/Projects').then((m) => ({ default: m.Projects })),
)
const Skills = lazy(() =>
  import('@/sections/Skills').then((m) => ({ default: m.Skills })),
)
const GitHub = lazy(() =>
  import('@/sections/GitHub').then((m) => ({ default: m.GitHub })),
)
const Leadership = lazy(() =>
  import('@/sections/Leadership').then((m) => ({ default: m.Leadership })),
)
const Education = lazy(() =>
  import('@/sections/Education').then((m) => ({ default: m.Education })),
)
const Contact = lazy(() =>
  import('@/sections/Contact').then((m) => ({ default: m.Contact })),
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
  'contact',
])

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
      <Navbar mode={mode} activeTheme={activeTheme} setMode={setMode} />

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 min-h-screen min-h-dvh overflow-x-clip pb-16 focus:outline-none"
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

        <Suspense fallback={<SectionSpacer minHeightClass="min-h-[560px]" />}>
          <Contact />
        </Suspense>
      </main>
    </>
  )
}

export default App
