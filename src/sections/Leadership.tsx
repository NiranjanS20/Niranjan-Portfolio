import { Users } from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Badge } from '@/components/ui/badge'
import { LEADERSHIP_ACTIVITIES, SECTION_HEADINGS } from '@/lib/portfolioData'

export function Leadership() {
  return (
    <section
      id="leadership"
      aria-labelledby="leadership-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="leadership-heading"
        title={SECTION_HEADINGS.leadership}
        icon={Users}
      />

      <Reveal
        stagger
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {LEADERSHIP_ACTIVITIES.map((item) => (
          <GlassCard
            key={item.id}
            as="article"
            className="flex flex-col justify-between p-6"
          >
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3
                  className="text-base font-semibold tracking-tight sm:text-lg"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {item.title}
                </h3>
                {item.period && (
                  <Badge
                    variant="secondary"
                    className="shrink-0 rounded-xl px-2.5 py-0.5 text-xs font-medium"
                  >
                    {item.period}
                  </Badge>
                )}
              </div>

              <p
                className="mt-3 text-sm leading-relaxed sm:text-base"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {item.description}
              </p>
            </div>
          </GlassCard>
        ))}
      </Reveal>
    </section>
  )
}
