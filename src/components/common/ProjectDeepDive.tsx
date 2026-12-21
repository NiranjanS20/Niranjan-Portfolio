import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import { createPortal } from 'react-dom'
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { GitHubIcon } from '@/components/common/BrandIcons'
import { Accent } from '@/components/common/Accent'
import { Display } from '@/components/common/Display'
import { Note } from '@/components/common/Note'
import { Scribble } from '@/components/common/Scribble'
import { Sticker } from '@/components/common/Sticker'
import { Badge } from '@/components/ui/badge'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'
import type { ProjectImage, ProjectItem } from '@/lib/portfolioData'

interface ProjectDeepDiveProps {
  project: ProjectItem
  originRect: DOMRect | null
  onClose: () => void
}

function ImageShowcaseCard({
  image,
  onInspect,
  compact = false,
}: {
  image: ProjectImage
  onInspect: (image: ProjectImage) => void
  compact?: boolean
}) {
  return (
    <figure
      className="group overflow-hidden rounded-2xl border transition-colors duration-300"
      style={{
        borderColor: 'var(--theme-glass-border)',
        backgroundColor: 'color-mix(in srgb, var(--theme-glass-tint) 85%, transparent)',
      }}
    >
      <div
        className="flex items-center justify-between border-b px-3.5 py-2"
        style={{ borderColor: 'var(--theme-glass-border)' }}
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#ff5f56]" />
            <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
            <span className="size-2.5 rounded-full bg-[#27c93f]" />
          </div>
          <span
            className="text-[11px] font-semibold tracking-wider uppercase"
            style={{ color: 'var(--theme-accent)' }}
          >
            {image.eyebrow}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(image)}
          aria-label={`Inspect ${image.eyebrow} full screen`}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          <Maximize2 className="size-3" aria-hidden="true" />
          <span>Expand</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onInspect(image)}
        aria-label={`Zoom image: ${image.alt}`}
        className="block w-full cursor-zoom-in overflow-hidden bg-slate-950/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--theme-accent)]"
      >
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          className={`h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
            compact ? 'max-h-[340px] object-top' : 'max-h-[420px] object-top'
          }`}
        />
      </button>

      <figcaption
        className="border-t px-3.5 py-2.5 text-xs leading-relaxed"
        style={{
          borderColor: 'var(--theme-glass-border)',
          color: 'var(--theme-text-muted)',
        }}
      >
        {image.caption}
      </figcaption>
    </figure>
  )
}

export function ProjectDeepDive({
  project,
  originRect,
  onClose,
}: ProjectDeepDiveProps) {
  const details = project.details
  const prefersReducedMotion = useReducedMotion()

  const rootRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const lightboxImgRef = useRef<HTMLImageElement>(null)
  const isClosingRef = useRef(false)

  const [selectedLayer, setSelectedLayer] = useState<string>('all')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const images = useMemo(() => details?.images ?? [], [details])

  const triggerClose = useCallback(() => {
    if (isClosingRef.current) {
      return
    }
    isClosingRef.current = true

    if (
      prefersReducedMotion ||
      !shellRef.current ||
      !backdropRef.current
    ) {
      onClose()
      return
    }

    const tl = gsap.timeline({
      onComplete: onClose,
    })

    tl.to(shellRef.current, {
      scale: 0.96,
      y: 14,
      opacity: 0,
      duration: 0.16,
      ease: 'power2.in',
    }).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.15,
        ease: 'power2.in',
      },
      '<',
    )
  }, [onClose, prefersReducedMotion])

  // Lock body scroll and manage keyboard navigation / focus trap
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtnRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (lightboxIndex !== null && images.length > 0) {
        if (event.key === 'Escape') {
          event.preventDefault()
          setLightboxIndex(null)
          return
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          setLightboxIndex((prev) =>
            prev === null ? 0 : (prev + 1) % images.length,
          )
          return
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          setLightboxIndex((prev) =>
            prev === null
              ? 0
              : (prev - 1 + images.length) % images.length,
          )
          return
        }
      }

      if (event.key === 'Escape') {
        event.preventDefault()
        triggerClose()
        return
      }

      if (event.key === 'Tab' && shellRef.current) {
        const focusables = Array.from(
          shellRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null)

        if (focusables.length === 0) {
          return
        }
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [images.length, lightboxIndex, triggerClose])

  // Rect-anchored GSAP Deep-Dive entrance + chapter reveals
  useGsapContext(
    rootRef,
    () => {
      const backdropEl = backdropRef.current
      const shellEl = shellRef.current
      const scrollEl = scrollRef.current
      if (!backdropEl || !shellEl || !scrollEl) {
        return
      }

      const isCompactViewport = window.innerWidth < 768
      const targetRect = shellEl.getBoundingClientRect()
      let fromVars: gsap.TweenVars = {
        y: 18,
        scale: isCompactViewport ? 0.98 : 0.94,
        opacity: 0,
      }

      if (
        !isCompactViewport &&
        originRect &&
        targetRect.width > 0 &&
        targetRect.height > 0
      ) {
        const dx =
          originRect.left +
          originRect.width / 2 -
          (targetRect.left + targetRect.width / 2)
        const dy =
          originRect.top +
          originRect.height / 2 -
          (targetRect.top + targetRect.height / 2)
        const scaleX = Math.max(
          0.35,
          Math.min(0.96, originRect.width / targetRect.width),
        )
        const scaleY = Math.max(
          0.3,
          Math.min(0.96, originRect.height / targetRect.height),
        )
        fromVars = {
          x: dx,
          y: dy,
          scaleX,
          scaleY,
          opacity: 0.5,
        }
      }

      const tl = gsap.timeline()
      tl.fromTo(
        backdropEl,
        { opacity: 0 },
        {
          opacity: 1,
          duration: isCompactViewport ? 0.16 : 0.22,
          ease: 'power2.out',
        },
      )
        .fromTo(
          shellEl,
          fromVars,
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            scale: 1,
            opacity: 1,
            duration: isCompactViewport ? 0.22 : 0.34,
            ease: isCompactViewport ? 'power3.out' : 'expo.out',
            clearProps: 'transform',
          },
          '<',
        )
        .fromTo(
          shellEl.querySelectorAll('[data-dive-enter]'),
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.24,
            stagger: 0.03,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          },
          '-=0.14',
        )

      const chapters = Array.from(
        shellEl.querySelectorAll<HTMLElement>('[data-dive-chapter]'),
      )
      chapters.forEach((chapter) => {
        gsap.fromTo(
          chapter,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.3,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: chapter,
              scroller: scrollEl,
              start: 'top 96%',
              once: true,
            },
          },
        )
      })
    },
    [project.id, originRect],
  )

  // Subtle cross-slide animation when switching lightbox slides
  useGsapContext(
    rootRef,
    () => {
      if (lightboxIndex === null || !lightboxImgRef.current) {
        return
      }
      gsap.fromTo(
        lightboxImgRef.current,
        { opacity: 0, scale: 0.97 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          ease: 'power2.out',
          clearProps: 'transform',
        },
      )
    },
    [lightboxIndex],
  )

  // Update reading progress bar cleanly on modal scroll
  const handleBodyScroll = () => {
    const el = scrollRef.current
    const bar = progressRef.current
    if (!el || !bar) {
      return
    }
    const maxScroll = el.scrollHeight - el.clientHeight
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollTop / maxScroll)) : 0
    bar.style.transform = `scaleX(${ratio})`
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      triggerClose()
    }
  }

  const inspectImage = (image: ProjectImage) => {
    const idx = images.findIndex((img) => img.id === image.id)
    setLightboxIndex(idx >= 0 ? idx : 0)
  }

  if (!details || typeof document === 'undefined') {
    return null
  }

  const h = details.headings
  const portalGridClass =
    details.portals.length >= 4
      ? 'grid grid-cols-1 gap-3 md:grid-cols-2'
      : 'grid grid-cols-1 gap-3 md:grid-cols-3'
  const portalImage = images[0]
  const pillarsImage = images[1]
  const cockpitImage = images[2]
  const secondaryChapter3Image = images.length >= 5 ? images[3] : null
  const toolsImage = images.length >= 5 ? images[4] : images[3]

  const visibleLayers =
    selectedLayer === 'all'
      ? details.stackLayers
      : details.stackLayers.filter((layer) => layer.id === selectedLayer)

  const activeLightboxImage =
    lightboxIndex !== null ? images[lightboxIndex] ?? null : null

  return createPortal(
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="deep-dive-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6"
    >
      {/* Backdrop scrim */}
      <div
        ref={backdropRef}
        onClick={handleBackdropClick}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm md:backdrop-blur-md dark:bg-slate-950/75"
      />

      {/* Deep-dive sheet */}
      <div
        ref={shellRef}
        className="glass relative z-10 flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--theme-glass-tint) 86%, var(--background))',
          borderColor: 'var(--theme-glass-border-hover)',
          color: 'var(--theme-text-primary)',
        }}
      >
        {/* Sticky Top Header */}
        <header
          className="relative shrink-0 border-b px-4 py-3.5 sm:px-6 sm:py-4"
          style={{ borderColor: 'var(--theme-glass-border)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5">
              <Sticker
                shape="round"
                rotate={-2}
                className="max-w-full shrink whitespace-normal text-left"
              >
                {details.eventBadge}
              </Sticker>
              <Display
                as="h2"
                id="deep-dive-title"
                shadow
                className="text-xl font-bold sm:text-2xl md:text-3xl"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                <Scribble>
                  <Accent>{project.name}</Accent>
                </Scribble>{' '}
                Deep Dive
              </Display>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] sm:text-sm"
                style={{
                  borderColor: 'var(--theme-glass-border)',
                  color: 'var(--theme-accent)',
                }}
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
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] sm:text-sm"
                  style={{
                    borderColor: 'var(--theme-glass-border)',
                    color: 'var(--theme-accent)',
                  }}
                >
                  <Globe className="size-4" aria-hidden="true" />
                  <span>Live</span>
                </a>
              )}

              <button
                ref={closeBtnRef}
                type="button"
                onClick={triggerClose}
                aria-label="Close project deep dive"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-xl border transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                style={{
                  borderColor: 'var(--theme-glass-border)',
                  color: 'var(--theme-text-primary)',
                }}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scroll depth progress bar */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[2.5px] overflow-hidden"
          >
            <div
              ref={progressRef}
              className="h-full w-full origin-left transition-transform duration-75"
              style={{
                backgroundColor: 'var(--theme-accent)',
                transform: 'scaleX(0)',
              }}
            />
          </div>
        </header>

        {/* Scrollable Case Study Content */}
        <div
          ref={scrollRef}
          onScroll={handleBodyScroll}
          className="flex-1 space-y-10 overflow-x-hidden overflow-y-auto px-4 py-6 sm:space-y-12 sm:px-8 sm:py-8"
        >
          {/* CHAPTER 1: Overview, Scope, Portals + Landing Portal Screenshot */}
          <section
            aria-label="Overview and portal architecture"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
          >
            <div className="space-y-5 lg:col-span-6">
              <div data-dive-enter>
                <p
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--theme-accent)' }}
                >
                  {h?.chapter1Eyebrow ?? 'Chapter 01 · Context & Role Scope'}
                </p>
                <Display
                  as="h3"
                  className="mt-1 text-xl font-bold sm:text-2xl"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {project.subtitle}
                </Display>
                <p
                  className="mt-3 text-sm leading-relaxed sm:text-base"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {details.overview}
                </p>
              </div>

              <div
                data-dive-enter
                className="rounded-2xl border p-4"
                style={{ borderColor: 'var(--theme-glass-border)' }}
              >
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0"
                    style={{ color: 'var(--theme-accent)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <p
                      className="text-xs font-semibold sm:text-sm"
                      style={{ color: 'var(--theme-text-primary)' }}
                    >
                      {details.scopeSummary}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {details.minesHighlight.map((mine) => (
                        <Badge
                          key={mine}
                          variant="secondary"
                          className="h-auto rounded-xl px-2.5 py-1 text-left text-xs font-medium whitespace-normal"
                        >
                          {mine}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div
                data-dive-enter
                className="rounded-2xl border p-4"
                style={{ borderColor: 'var(--theme-glass-border)' }}
              >
                <div className="flex items-center gap-2">
                  <Users
                    className="size-4 shrink-0"
                    style={{ color: 'var(--theme-accent)' }}
                    aria-hidden="true"
                  />
                  <span
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--theme-text-primary)' }}
                  >
                    Contributors ({details.contributors.length})
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {details.contributors.map((person) => (
                    <Badge
                      key={person}
                      variant="outline"
                      className="h-auto rounded-xl px-2.5 py-1 text-left text-xs font-medium whitespace-normal"
                      style={{
                        borderColor: 'var(--theme-glass-border-hover)',
                        color: 'var(--theme-text-primary)',
                      }}
                    >
                      {person}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6" data-dive-enter>
              {portalImage && (
                <ImageShowcaseCard
                  image={portalImage}
                  onInspect={inspectImage}
                />
              )}

              {project.note && (
                <div className="flex justify-end">
                  <div
                    className="inline-block -rotate-1 rounded-xl px-3.5 py-2 shadow-sm"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, rgba(255, 250, 232, 0.94) 90%, var(--theme-accent) 10%)',
                      border: '1px solid var(--theme-glass-border)',
                      color: '#18181b',
                    }}
                  >
                    <Note className="text-sm">{project.note}</Note>
                  </div>
                </div>
              )}
            </div>

            {/* 3 Strict JWT RBAC Portals */}
            <div data-dive-enter className="lg:col-span-12">
              <div className="mb-3 flex items-center gap-2">
                <ShieldCheck
                  className="size-4"
                  style={{ color: 'var(--theme-accent)' }}
                  aria-hidden="true"
                />
                <span
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {h?.portalsHeading ?? '3 Strict JWT RBAC Portals'}
                </span>
              </div>
              <div className={portalGridClass}>
                {details.portals.map((portal) => (
                  <div
                    key={portal.id}
                    className="rounded-2xl border p-4"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <span
                      className="text-[11px] font-semibold tracking-wider uppercase"
                      style={{ color: 'var(--theme-accent)' }}
                    >
                      {portal.audience}
                    </span>
                    <Display
                      as="h4"
                      className="mt-1 text-base font-semibold"
                      style={{ color: 'var(--theme-text-primary)' }}
                    >
                      {portal.role}
                    </Display>
                    <p
                      className="mt-2 text-xs leading-relaxed sm:text-sm"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {portal.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CHAPTER 2: What We're Solving + Verified AI Benchmarks */}
          <section
            data-dive-chapter
            aria-label="Intelligence goals and AI engine benchmarks"
            className="space-y-6 border-t pt-8"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <div>
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--theme-accent)' }}
              >
                {h?.chapter2Eyebrow ??
                  'Chapter 02 · Intelligence Goals & Verified AI Engine'}
              </p>
              <Display
                as="h3"
                className="mt-1 text-xl font-bold sm:text-2xl"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {h?.chapter2Title ??
                  'From Uncertain Reserves to Predictable Production'}
              </Display>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-6">
                {pillarsImage && (
                  <ImageShowcaseCard
                    image={pillarsImage}
                    onInspect={inspectImage}
                  />
                )}
              </div>

              <div className="space-y-3 lg:col-span-6">
                {details.pillars.map((pillar) => (
                  <div
                    key={pillar.number}
                    className="rounded-2xl border p-4"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="text-xs font-bold tracking-wider uppercase"
                        style={{ color: 'var(--theme-accent)' }}
                      >
                        {pillar.number} · {pillar.tag}
                      </span>
                    </div>
                    <Display
                      as="h4"
                      className="mt-1 text-base font-semibold"
                      style={{ color: 'var(--theme-text-primary)' }}
                    >
                      {pillar.title}
                    </Display>
                    <p
                      className="mt-1.5 text-xs leading-relaxed sm:text-sm"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Verified AI Pipeline Benchmarks */}
            <div>
              <div className="mb-3 flex items-center gap-2">
                <Cpu
                  className="size-4"
                  style={{ color: 'var(--theme-accent)' }}
                  aria-hidden="true"
                />
                <span
                  className="text-xs font-semibold tracking-wider uppercase"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {h?.benchmarksHeading ??
                    'Core AI Architecture & Verified Benchmarks'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {details.benchmarks.map((bench) => (
                  <div
                    key={bench.id}
                    className="flex flex-col justify-between rounded-2xl border p-4 sm:p-5"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <Display
                          as="h4"
                          className="text-base font-semibold sm:text-lg"
                          style={{ color: 'var(--theme-text-primary)' }}
                        >
                          {bench.pipeline}
                        </Display>
                        <Badge
                          variant="outline"
                          className="h-auto rounded-xl px-2.5 py-1 text-left text-[11px] font-medium whitespace-normal"
                          style={{
                            borderColor: 'var(--theme-accent)',
                            color: 'var(--theme-accent)',
                          }}
                        >
                          {bench.latencyOrNote}
                        </Badge>
                      </div>
                      <p
                        className="mt-1.5 text-xs font-medium sm:text-sm"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {bench.method}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {bench.metrics.map((metric) => (
                        <Badge
                          key={metric}
                          variant="secondary"
                          className="h-auto rounded-xl px-2.5 py-1 text-left text-xs font-semibold whitespace-normal"
                        >
                          {metric}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CHAPTER 3: Operations Cockpit + Performance Hardening */}
          <section
            data-dive-chapter
            aria-label="Operations cockpit and performance engineering"
            className="space-y-6 border-t pt-8"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <div>
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--theme-accent)' }}
              >
                {h?.chapter3Eyebrow ??
                  'Chapter 03 · Site Cockpit & Performance Hardening'}
              </p>
              <Display
                as="h3"
                className="mt-1 text-xl font-bold sm:text-2xl"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {h?.chapter3Title ??
                  'Production Reliability, Latency & Verification'}
              </Display>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                {cockpitImage && (
                  <ImageShowcaseCard
                    image={cockpitImage}
                    onInspect={inspectImage}
                    compact
                  />
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                {details.engineeringStats.map((stat) => (
                  <div
                    key={stat.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border p-3.5"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <div>
                      <p
                        className="text-xs font-semibold tracking-wider uppercase"
                        style={{ color: 'var(--theme-text-primary)' }}
                      >
                        {stat.label}
                      </p>
                      <p
                        className="mt-0.5 text-xs leading-snug"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {stat.detail}
                      </p>
                    </div>
                    <span
                      className="shrink-0 text-lg font-bold tracking-tight sm:text-xl"
                      style={{ color: 'var(--theme-accent)' }}
                    >
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 4 Core Architectural Layers Owned */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {details.ownershipLayers.map((item) => (
                <div
                  key={item.layer}
                  className="rounded-2xl border p-4"
                  style={{ borderColor: 'var(--theme-glass-border)' }}
                >
                  <p
                    className="text-xs font-bold tracking-wider uppercase"
                    style={{ color: 'var(--theme-accent)' }}
                  >
                    {item.layer}
                  </p>
                  <p
                    className="mt-1.5 text-xs leading-relaxed sm:text-sm"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            {secondaryChapter3Image && (
              <ImageShowcaseCard
                image={secondaryChapter3Image}
                onInspect={inspectImage}
                compact
              />
            )}
          </section>

          {/* CHAPTER 4: 5 Digital Mine Tools + Interactive Stack Explorer */}
          <section
            data-dive-chapter
            aria-label="Workspace modules and technology stack"
            className="space-y-6 border-t pt-8"
            style={{ borderColor: 'var(--theme-glass-border)' }}
          >
            <div>
              <p
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--theme-accent)' }}
              >
                {h?.chapter4Eyebrow ??
                  'Chapter 04 · Mine Operations Modules & Full Stack'}
              </p>
              <Display
                as="h3"
                className="mt-1 text-xl font-bold sm:text-2xl"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {h?.chapter4Title ??
                  'Five Intelligence Workspaces Across the Stack'}
              </Display>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              <div className="space-y-2.5 lg:col-span-6">
                {details.tools.map((tool) => (
                  <div
                    key={tool.number}
                    className="rounded-2xl border p-3.5"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Display
                        as="h4"
                        className="text-sm font-semibold sm:text-base"
                        style={{ color: 'var(--theme-text-primary)' }}
                      >
                        {tool.number} · {tool.name}
                      </Display>
                      <span
                        className="text-[11px] font-semibold uppercase"
                        style={{ color: 'var(--theme-accent)' }}
                      >
                        {tool.category}
                      </span>
                    </div>
                    <p
                      className="mt-1 text-xs leading-relaxed sm:text-sm"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {tool.summary}
                    </p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-6">
                {toolsImage && (
                  <ImageShowcaseCard
                    image={toolsImage}
                    onInspect={inspectImage}
                  />
                )}
              </div>
            </div>

            {/* Interactive 5-Layer Stack Filter */}
            <div
              className="rounded-2xl border p-4 sm:p-5"
              style={{ borderColor: 'var(--theme-glass-border)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Layers
                    className="size-4"
                    style={{ color: 'var(--theme-accent)' }}
                    aria-hidden="true"
                  />
                  <span
                    className="text-xs font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--theme-text-primary)' }}
                  >
                    Full Technology Stack
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter technology stack by layer"
                  className="flex flex-wrap gap-1.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedLayer === 'all'}
                    onClick={() => setSelectedLayer('all')}
                    className="cursor-pointer rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                    style={{
                      backgroundColor:
                        selectedLayer === 'all'
                          ? 'var(--theme-accent)'
                          : 'transparent',
                      color:
                        selectedLayer === 'all'
                          ? 'var(--theme-accent-foreground)'
                          : 'var(--theme-text-muted)',
                      border: '1px solid var(--theme-glass-border)',
                    }}
                  >
                    All Layers
                  </button>

                  {details.stackLayers.map((layer) => (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedLayer === layer.id}
                      onClick={() => setSelectedLayer(layer.id)}
                      className="cursor-pointer rounded-xl px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                      style={{
                        backgroundColor:
                          selectedLayer === layer.id
                            ? 'var(--theme-accent)'
                            : 'transparent',
                        color:
                          selectedLayer === layer.id
                            ? 'var(--theme-accent-foreground)'
                            : 'var(--theme-text-muted)',
                        border: '1px solid var(--theme-glass-border)',
                      }}
                    >
                      {layer.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleLayers.map((layer) => (
                  <div
                    key={layer.id}
                    className="rounded-xl border p-3.5"
                    style={{ borderColor: 'var(--theme-glass-border)' }}
                  >
                    <p
                      className="text-xs font-bold tracking-wider uppercase"
                      style={{ color: 'var(--theme-accent)' }}
                    >
                      {layer.label}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {layer.technologies.map((tech) => (
                        <Badge
                          key={tech}
                          variant="secondary"
                          className="h-auto rounded-xl px-2.5 py-1 text-left text-xs font-medium whitespace-normal"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <footer
            className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs"
            style={{
              borderColor: 'var(--theme-glass-border)',
              color: 'var(--theme-text-muted)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles
                className="size-3.5"
                style={{ color: 'var(--theme-accent)' }}
                aria-hidden="true"
              />
              <span>Click any screenshot above to inspect full screen.</span>
            </span>

            <button
              type="button"
              onClick={triggerClose}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
              style={{
                borderColor: 'var(--theme-glass-border)',
                color: 'var(--theme-text-primary)',
              }}
            >
              Back to Projects
            </button>
          </footer>
        </div>
      </div>

      {/* Fullscreen Image Lightbox */}
      {activeLightboxImage && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxImage.eyebrow}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxIndex(null)
            }
          }}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-slate-950/90 p-3 backdrop-blur-md sm:p-6"
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between gap-3 text-white">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                {activeLightboxImage.eyebrow} · {lightboxIndex + 1} / {images.length}
              </p>
              <p className="truncate text-xs text-slate-300 sm:text-sm">
                {activeLightboxImage.caption}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex w-full max-w-5xl items-center justify-center">
            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + images.length) % images.length,
                  )
                }
                aria-label="Previous screenshot"
                className="absolute left-2 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-slate-900/75 text-white hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
            )}

            <img
              ref={lightboxImgRef}
              src={activeLightboxImage.src}
              alt={activeLightboxImage.alt}
              width={activeLightboxImage.width}
              height={activeLightboxImage.height}
              className="max-h-[74vh] w-auto max-w-full rounded-2xl border border-white/20 object-contain shadow-2xl"
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % images.length)
                }
                aria-label="Next screenshot"
                className="absolute right-2 z-10 inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-slate-900/75 text-white hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-white"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${img.eyebrow}`}
                  className={`cursor-pointer overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-2 focus-visible:outline-white ${
                    idx === lightboxIndex
                      ? 'border-sky-400 opacity-100'
                      : 'border-white/20 opacity-60 hover:opacity-90'
                  }`}
                >
                  <img
                    src={img.src}
                    alt=""
                    width={96}
                    height={54}
                    className="h-12 w-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>,
    document.body,
  )
}
