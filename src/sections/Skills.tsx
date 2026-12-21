import { useRef, type PointerEvent } from 'react'
import { Cpu } from 'lucide-react'
import { Display } from '@/components/common/Display'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Badge } from '@/components/ui/badge'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'
import { SECTION_HEADINGS, SKILL_GROUPS } from '@/lib/portfolioData'

const MAX_DRAG_DISTANCE_PX = 40

interface DragState {
  pointerId: number
  startX: number
  startY: number
  moved: boolean
}

function DraggableSkillBadge({
  skill,
  prefersReducedMotion,
}: {
  skill: string
  prefersReducedMotion: boolean
}) {
  const dragRef = useRef<DragState | null>(null)

  const snapBack = (el: HTMLElement) => {
    dragRef.current = null
    if (prefersReducedMotion) {
      gsap.set(el, { x: 0, y: 0 })
      return
    }
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.4)',
    })
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }
    const el = event.currentTarget
    gsap.killTweensOf(el)
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    }
    try {
      el.setPointerCapture(event.pointerId)
    } catch {
      // Ignore pointer capture errors
    }
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) {
      return
    }
    let dx = event.clientX - state.startX
    let dy = event.clientY - state.startY
    const dist = Math.hypot(dx, dy)
    if (dist > 3) {
      state.moved = true
    }
    if (dist > MAX_DRAG_DISTANCE_PX) {
      dx = (dx / dist) * MAX_DRAG_DISTANCE_PX
      dy = (dy / dist) * MAX_DRAG_DISTANCE_PX
    }
    gsap.set(event.currentTarget, { x: dx, y: dy })
  }

  const handlePointerEnd = (event: PointerEvent<HTMLButtonElement>) => {
    const state = dragRef.current
    if (!state || state.pointerId !== event.pointerId) {
      return
    }
    const el = event.currentTarget
    try {
      if (el.hasPointerCapture(event.pointerId)) {
        el.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release errors
    }
    snapBack(el)
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion) {
      return
    }
    // Gentle spring wiggle when activated via click or keyboard Enter/Space
    const el = event.currentTarget
    gsap.fromTo(
      el,
      { y: -6 },
      {
        y: 0,
        duration: 0.55,
        ease: 'elastic.out(1, 0.45)',
      },
    )
  }

  return (
    <Badge
      data-skill-badge
      variant="secondary"
      render={
        <button
          type="button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onClick={handleClick}
        />
      }
      className="h-auto cursor-grab touch-none select-none rounded-xl px-2.5 py-1 text-xs font-medium transition-colors active:cursor-grabbing sm:text-sm"
    >
      {skill}
    </Badge>
  )
}

export function Skills() {
  const gridRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useGsapContext(gridRef, () => {
    const gridEl = gridRef.current
    if (!gridEl) {
      return
    }

    const groups = Array.from(
      gridEl.querySelectorAll<HTMLElement>('[data-skill-group]'),
    )
    groups.forEach((group) => {
      const badges = group.querySelectorAll('[data-skill-badge]')
      if (badges.length === 0) {
        return
      }
      gsap.fromTo(
        badges,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.25,
          stagger: 0.015,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 92%',
            once: true,
          },
        },
      )
    })
  }, [])

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="skills-heading"
        title={SECTION_HEADINGS.skills}
        icon={Cpu}
      />

      <div ref={gridRef}>
        <Reveal
          stagger
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {SKILL_GROUPS.map((group) => (
            <GlassCard
              key={group.id}
              as="article"
              data-skill-group
              className="p-6"
            >
              <Display
                as="h3"
                className="text-base font-semibold sm:text-lg"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {group.category}
              </Display>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <DraggableSkillBadge
                    key={skill}
                    skill={skill}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                ))}
              </div>
            </GlassCard>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
