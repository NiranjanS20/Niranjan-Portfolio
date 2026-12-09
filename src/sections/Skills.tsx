import { useRef } from 'react'
import { Cpu } from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Badge } from '@/components/ui/badge'
import { useGsapContext } from '@/hooks/useGsapContext'
import { gsap } from '@/lib/gsap'
import { SECTION_HEADINGS, SKILL_GROUPS } from '@/lib/portfolioData'

export function Skills() {
  const gridRef = useRef<HTMLDivElement>(null)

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
      gsap.from(badges, {
        y: 8,
        opacity: 0,
        duration: 0.35,
        stagger: 0.03,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: group,
          start: 'top 85%',
          once: true,
        },
      })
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
              <h3
                className="text-base font-semibold tracking-tight sm:text-lg"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {group.category}
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.items.map((skill) => (
                  <Badge
                    key={skill}
                    data-skill-badge
                    variant="secondary"
                    className="rounded-xl px-2.5 py-1 text-xs font-medium sm:text-sm"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </GlassCard>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
