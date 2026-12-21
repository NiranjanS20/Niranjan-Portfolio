import { useRef } from 'react'
import { Briefcase, MapPin } from 'lucide-react'
import { Display } from '@/components/common/Display'
import { GlassCard } from '@/components/common/GlassCard'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Sticker } from '@/components/common/Sticker'
import { Badge } from '@/components/ui/badge'
import { useGsapContext } from '@/hooks/useGsapContext'
import { gsap } from '@/lib/gsap'
import { EXPERIENCES, SECTION_HEADINGS } from '@/lib/portfolioData'

export function Experience() {
  const timelineRef = useRef<HTMLDivElement>(null)

  useGsapContext(timelineRef, () => {
    const timelineEl = timelineRef.current
    if (!timelineEl) {
      return
    }

    const lineEl = timelineEl.querySelector('[data-timeline-line]')
    if (lineEl) {
      gsap.fromTo(
        lineEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: timelineEl,
            start: 'top 75%',
            end: 'bottom 75%',
            scrub: true,
          },
        },
      )
    }

    const cards = Array.from(
      timelineEl.querySelectorAll<HTMLElement>('[data-timeline-card]'),
    )

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      cards.forEach((card, index) => {
        const fromX = index % 2 === 0 ? -40 : 40
        gsap.from(card, {
          x: fromX,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        })
      })
    })

    mm.add('(max-width: 767px)', () => {
      cards.forEach((card) => {
        gsap.from(card, {
          y: 20,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: card,
            start: 'top 92%',
            once: true,
          },
        })
      })
    })
  }, [])

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 overflow-x-clip px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="experience-heading"
        title={SECTION_HEADINGS.experience}
        icon={Briefcase}
      />

      <div ref={timelineRef} className="relative space-y-6 md:pl-10">
        <div
          data-timeline-line
          aria-hidden="true"
          className="absolute top-2 bottom-2 left-3.5 hidden w-px origin-top md:block"
          style={{ backgroundColor: 'var(--theme-glass-border-hover)' }}
        />

        {EXPERIENCES.map((item) => (
          <div key={item.id} className="relative" data-timeline-card>
            <span
              aria-hidden="true"
              className="absolute top-7 -left-8.5 hidden size-4 rounded-full border-2 md:block"
              style={{
                backgroundColor: 'var(--theme-accent)',
                borderColor: 'var(--theme-glass-border-hover)',
              }}
            />

            <GlassCard as="article" className="p-6 sm:p-7">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Display
                      as="h3"
                      className="text-base font-semibold sm:text-lg"
                      style={{ color: 'var(--theme-text-primary)' }}
                    >
                      {item.role}
                    </Display>
                    {item.id === 'tedxcrce' && (
                      <Sticker shape="round" rotate={4}>
                        TEDxCRCE
                      </Sticker>
                    )}
                  </div>
                  <p
                    className="text-sm font-semibold sm:text-base"
                    style={{ color: 'var(--theme-accent)' }}
                  >
                    {item.organization}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {item.period && (
                    <Badge
                      variant="secondary"
                      className="h-auto max-w-full rounded-xl px-2.5 py-1 text-left text-xs font-medium whitespace-normal"
                    >
                      {item.period}
                    </Badge>
                  )}
                  <span
                    className="inline-flex items-center gap-1 text-xs font-medium sm:text-sm"
                    style={{ color: 'var(--theme-text-muted)' }}
                  >
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.location}</span>
                  </span>
                </div>
              </div>

              <ul
                className="mt-4 space-y-2 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {item.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--theme-accent)' }}
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>
        ))}
      </div>
    </section>
  )
}
