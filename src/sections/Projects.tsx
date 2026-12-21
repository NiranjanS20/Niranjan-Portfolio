import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import {
  ExternalLink,
  FolderKanban,
  Globe,
  Layers,
  RotateCw,
} from 'lucide-react'
import { GitHubIcon } from '@/components/common/BrandIcons'
import { Display } from '@/components/common/Display'
import { Doodle } from '@/components/common/Doodles'
import { Note } from '@/components/common/Note'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Sticker } from '@/components/common/Sticker'
import { Badge } from '@/components/ui/badge'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useVoice } from '@/hooks/useVoice'
import type { BearLineId } from '@/lib/bearLines'
import { PROJECTS, SECTION_HEADINGS, type ProjectItem } from '@/lib/portfolioData'
import { cn } from '@/lib/utils'

const loadProjectDeepDive = () => import('@/components/common/ProjectDeepDive')

const ProjectDeepDive = lazy(() =>
  loadProjectDeepDive().then((m) => ({
    default: m.ProjectDeepDive,
  })),
)

const PROJECT_CUE_MAP: Record<string, BearLineId> = {
  qidre: 'project-qidre',
  gridmitra: 'project-gridmitra',
  moil: 'project-moil',
  'delphiminds-ai': 'project-delphi',
}

const PROJECT_TILTS = [-1.2, 0.8, -0.7, 1.1] as const
const STICKY_NOTE_DELAY_MS = 400

interface ProjectFlipCardProps {
  project: ProjectItem
  index: number
  prefersReducedMotion: boolean
  scheduleHoverLine: (id: BearLineId) => void
  cancelHoverLine: (id: BearLineId) => void
  onOpenDeepDive: (
    project: ProjectItem,
    originRect: DOMRect | null,
    triggerEl: HTMLElement | null,
  ) => void
}

function ProjectFlipCard({
  project,
  index,
  prefersReducedMotion,
  scheduleHoverLine,
  cancelHoverLine,
  onOpenDeepDive,
}: ProjectFlipCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [manualFlip, setManualFlip] = useState<boolean | null>(null)
  const [showStickyNote, setShowStickyNote] = useState(false)
  const cardRef = useRef<HTMLElement>(null)
  const stickyTimerRef = useRef<number | null>(null)

  const hasDeepDive = Boolean(project.details)
  const previewImage = project.previewImage ?? project.details?.images?.[0]
  const hoverCueId: BearLineId = PROJECT_CUE_MAP[project.id] ?? 'project-general'
  const effectiveFlipped = manualFlip !== null ? manualFlip : isHovered
  const tiltDeg = PROJECT_TILTS[index % PROJECT_TILTS.length]

  useEffect(() => {
    return () => {
      if (stickyTimerRef.current !== null) {
        window.clearTimeout(stickyTimerRef.current)
      }
    }
  }, [])

  const isFinePointer = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') {
      return false
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return event.pointerType === 'mouse'
    }
    return window.matchMedia('(pointer: fine)').matches
  }

  const clearStickyTimer = () => {
    if (stickyTimerRef.current !== null) {
      window.clearTimeout(stickyTimerRef.current)
      stickyTimerRef.current = null
    }
  }

  const handlePointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (!isFinePointer(event)) {
      return
    }
    void loadProjectDeepDive()
    scheduleHoverLine(hoverCueId)

    if (project.note) {
      clearStickyTimer()
      stickyTimerRef.current = window.setTimeout(() => {
        stickyTimerRef.current = null
        setShowStickyNote(true)
      }, STICKY_NOTE_DELAY_MS)
    }

    setIsHovered(true)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (!isFinePointer(event)) {
      return
    }
    cancelHoverLine(hoverCueId)
    clearStickyTimer()
    setShowStickyNote(false)
    setIsHovered(false)
    setManualFlip(null)
  }

  const handleFlipToggle = () => {
    setManualFlip((prev) => {
      const current = prev !== null ? prev : isHovered
      return !current
    })
  }

  const triggerDeepDive = (triggerEl: HTMLElement | null) => {
    if (!project.details) {
      return
    }
    cancelHoverLine(hoverCueId)
    clearStickyTimer()
    setShowStickyNote(false)

    const cardEl = cardRef.current
    const rect = cardEl ? cardEl.getBoundingClientRect() : null
    onOpenDeepDive(project, rect, triggerEl)
  }

  const handleCardClick = (event: MouseEvent<HTMLElement>) => {
    if (!hasDeepDive) {
      return
    }
    if (
      event.target instanceof Element &&
      event.target.closest('a, button')
    ) {
      return
    }
    triggerDeepDive(
      cardRef.current?.querySelector<HTMLElement>(
        'button[aria-haspopup="dialog"]',
      ) ?? null,
    )
  }

  const cardSurfaceClass =
    'glass flip-card-face col-start-1 row-start-1 flex flex-col justify-between p-6 transition-[border-color,background-color,box-shadow] duration-300 ease-out hover:border-[var(--theme-glass-border-hover)] motion-reduce:transition-none'

  return (
    <article
      ref={cardRef}
      onClick={handleCardClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{ '--card-tilt': `${tiltDeg}deg` } as CSSProperties}
      className={cn(
        'project-tilt flip-card relative flex flex-col',
        hasDeepDive && 'cursor-pointer',
      )}
    >
      {showStickyNote && project.note && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 right-2 z-20 max-w-[calc(100%-1rem)] -rotate-2 rounded-xl px-3 py-2 shadow-sm sm:-right-2 sm:max-w-[210px]"
          style={{
            backgroundColor:
              'color-mix(in srgb, rgba(255, 250, 232, 0.94) 90%, var(--theme-accent) 10%)',
            WebkitBackdropFilter: 'blur(12px)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--theme-glass-border)',
            color: '#18181b',
          }}
        >
          <Note className="block text-xs sm:text-sm">{project.note}</Note>
        </div>
      )}

      <div
        data-flipped={prefersReducedMotion ? 'false' : String(effectiveFlipped)}
        className="flip-card-inner grid flex-1 grid-cols-1 grid-rows-1"
      >
        {/* Front Face */}
        <div
          aria-hidden={effectiveFlipped}
          className={cn(
            cardSurfaceClass,
            effectiveFlipped ? 'pointer-events-none' : 'pointer-events-auto',
            prefersReducedMotion && effectiveFlipped && 'hidden',
          )}
        >
          <div>
            <div
              className="mb-4 overflow-hidden rounded-xl border"
              style={{
                borderColor: 'var(--theme-glass-border)',
                backgroundColor: 'rgba(15, 23, 42, 0.2)',
              }}
            >
              <div
                className="flex items-center justify-between gap-2 border-b px-3 py-1.5"
                style={{ borderColor: 'var(--theme-glass-border)' }}
              >
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="size-2 rounded-full bg-[#ff5f56]" />
                  <span className="size-2 rounded-full bg-[#ffbd2e]" />
                  <span className="size-2 rounded-full bg-[#27c93f]" />
                </div>
                <span
                  className="truncate text-[10px] font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {previewImage ? previewImage.eyebrow : 'Workflow Preview'}
                </span>
              </div>

              {previewImage ? (
                <div className="aspect-[21/10] w-full overflow-hidden bg-slate-950/20">
                  <img
                    src={previewImage.src}
                    alt={previewImage.alt}
                    width={previewImage.width}
                    height={previewImage.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className="flex aspect-[21/10] w-full flex-col justify-between p-3.5 sm:p-4"
                  style={{
                    background:
                      'linear-gradient(135deg, color-mix(in srgb, var(--theme-accent) 22%, rgba(15, 23, 42, 0.9)), rgba(15, 23, 42, 0.94))',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wide text-white/95">
                      {project.name}
                    </span>
                    <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/85">
                      LLM + ML Pipeline
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-medium text-white/90 sm:gap-2">
                    <div className="rounded-lg border border-white/15 bg-white/10 px-1.5 py-2">
                      Resume Parse
                    </div>
                    <div className="rounded-lg border border-white/15 bg-white/10 px-1.5 py-2">
                      Skill Gap
                    </div>
                    <div className="rounded-lg border border-white/15 bg-white/10 px-1.5 py-2">
                      Career Path
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-start justify-between gap-2">
              <Display
                as="h3"
                className="min-w-0 text-base font-semibold sm:text-lg"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {project.name}
              </Display>

              {(project.recommended || project.featured) && (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  {project.recommended && (
                    <Sticker shape="star" rotate={4}>
                      Recommended
                    </Sticker>
                  )}
                  {project.featured && (
                    <Sticker shape="round" rotate={-3}>
                      Featured
                    </Sticker>
                  )}
                </div>
              )}
            </div>

            {project.subtitle && (
              <p
                className="mt-1 text-xs font-medium sm:text-sm"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {project.subtitle}
              </p>
            )}

            <p
              className="mt-3 text-sm leading-relaxed"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {project.description}
            </p>

            {project.metrics && project.metrics.length > 0 && (
              <div className="mt-4 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap">
                {project.metrics.map((metric) => (
                  <Badge
                    key={metric}
                    variant="outline"
                    className="h-auto w-full max-w-full justify-start rounded-xl px-3 py-1.5 text-left text-xs leading-snug font-medium whitespace-normal break-words sm:w-fit"
                    style={{
                      borderColor: 'var(--theme-accent)',
                      color: 'var(--theme-text-primary)',
                    }}
                  >
                    {metric}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t pt-3"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {project.stack.slice(0, 2).join(' · ')}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {hasDeepDive && (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open ${project.name} deep dive with screenshots and benchmarks`}
                  tabIndex={effectiveFlipped ? -1 : 0}
                  onPointerDown={() => void loadProjectDeepDive()}
                  onClick={(e) => triggerDeepDive(e.currentTarget)}
                  className="inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                  style={{
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-foreground)',
                  }}
                >
                  <Layers className="size-3.5" aria-hidden="true" />
                  <span>Deep Dive</span>
                </button>
              )}
              <button
                type="button"
                aria-pressed={effectiveFlipped}
                aria-label={`Flip ${project.name} card to stack and links`}
                tabIndex={effectiveFlipped ? -1 : 0}
                onClick={handleFlipToggle}
                className="inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--theme-accent)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                style={{
                  borderColor: 'var(--theme-glass-border)',
                  color: 'var(--theme-accent)',
                }}
              >
                <RotateCw className="size-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
            </div>
          </div>
        </div>

        {/* Back Face */}
        <div
          aria-hidden={!effectiveFlipped}
          className={cn(
            cardSurfaceClass,
            !prefersReducedMotion && 'flip-card-back',
            effectiveFlipped ? 'pointer-events-auto' : 'pointer-events-none',
            prefersReducedMotion && !effectiveFlipped && 'hidden',
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <Display
                as="h3"
                className="text-base font-semibold sm:text-lg"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {project.name}
              </Display>
              <span
                className="text-xs font-medium"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                Tech Stack
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="h-auto max-w-full rounded-xl px-2.5 py-1 text-left text-xs font-medium whitespace-normal"
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} on GitHub`}
                tabIndex={effectiveFlipped ? 0 : -1}
                className="inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
                style={{ color: 'var(--theme-accent)' }}
              >
                <GitHubIcon monochrome className="size-4" />
                <span>GitHub</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open live site for ${project.name}`}
                  tabIndex={effectiveFlipped ? 0 : -1}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
                  style={{ color: 'var(--theme-accent)' }}
                >
                  <Globe className="size-4" aria-hidden="true" />
                  <span>Live</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex items-center gap-2">
              {hasDeepDive && (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={`Open ${project.name} deep dive with screenshots and benchmarks`}
                  tabIndex={effectiveFlipped ? 0 : -1}
                  onPointerDown={() => void loadProjectDeepDive()}
                  onClick={(e) => triggerDeepDive(e.currentTarget)}
                  className="inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                  style={{
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-foreground)',
                  }}
                >
                  <Layers className="size-3.5" aria-hidden="true" />
                  <span>Deep Dive</span>
                </button>
              )}
              <button
                type="button"
                aria-pressed={effectiveFlipped}
                aria-label={`Flip ${project.name} card back to overview`}
                tabIndex={effectiveFlipped ? 0 : -1}
                onClick={handleFlipToggle}
                className="inline-flex cursor-pointer touch-manipulation items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--theme-accent)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                style={{
                  borderColor: 'var(--theme-glass-border)',
                  color: 'var(--theme-accent)',
                }}
              >
                <RotateCw className="size-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  const headingRef = useRef<HTMLDivElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const { playLine, scheduleHoverLine, cancelHoverLine } = useVoice()
  const [activeDeepDive, setActiveDeepDive] = useState<{
    project: ProjectItem
    originRect: DOMRect | null
  } | null>(null)

  const handleOpenDeepDive = (
    project: ProjectItem,
    originRect: DOMRect | null,
    triggerEl: HTMLElement | null,
  ) => {
    lastTriggerRef.current = triggerEl
    setActiveDeepDive({ project, originRect })
  }

  const handleCloseDeepDive = () => {
    setActiveDeepDive(null)
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus()
    })
  }

  useEffect(() => {
    const el = headingRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      void loadProjectDeepDive()
      return
    }

    // Warm up the Deep Dive modal chunk before the user taps a project card
    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          preloadObserver.disconnect()
          void loadProjectDeepDive()
        }
      },
      { rootMargin: '500px 0px' },
    )
    preloadObserver.observe(el)

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          playLine('projects-enter')
        }
      },
      { threshold: 0.5 },
    )

    observer.observe(el)
    return () => {
      preloadObserver.disconnect()
      observer.disconnect()
    }
  }, [playLine])

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <Doodle
        variant="paw"
        size={42}
        className="absolute top-12 right-8 -rotate-12"
      />
      <div ref={headingRef}>
        <SectionHeader
          id="projects-heading"
          title={SECTION_HEADINGS.projects}
          icon={FolderKanban}
        />
      </div>

      <Reveal
        stagger={0.05}
        y={20}
        scale={0.98}
        duration={0.38}
        className="grid grid-cols-1 gap-6 md:grid-cols-2"
      >
        {PROJECTS.map((project, index) => (
          <ProjectFlipCard
            key={project.id}
            project={project}
            index={index}
            prefersReducedMotion={prefersReducedMotion}
            scheduleHoverLine={scheduleHoverLine}
            cancelHoverLine={cancelHoverLine}
            onOpenDeepDive={handleOpenDeepDive}
          />
        ))}
      </Reveal>

      {activeDeepDive && (
        <Suspense fallback={null}>
          <ProjectDeepDive
            project={activeDeepDive.project}
            originRect={activeDeepDive.originRect}
            onClose={handleCloseDeepDive}
          />
        </Suspense>
      )}
    </section>
  )
}
