import { TrendingUp } from 'lucide-react'
import { CountUp } from '@/components/common/CountUp'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { IMPACT_STATS, SECTION_HEADINGS } from '@/lib/portfolioData'

export function Impact() {
  return (
    <section
      id="impact"
      aria-labelledby="impact-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="impact-heading"
        title={SECTION_HEADINGS.impact}
        icon={TrendingUp}
      />

      <Reveal
        stagger
        className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
      >
        {IMPACT_STATS.map((stat) => (
          <GlassCard
            key={stat.id}
            as="article"
            className="flex flex-col items-center justify-center p-4 text-center sm:p-6"
          >
            <p
              className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl"
              style={{ color: 'var(--theme-accent)' }}
            >
              <CountUp
                value={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals ?? 0}
              />
            </p>
            <p
              className="mt-2 text-xs leading-snug font-medium sm:text-sm"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {stat.label}
            </p>
          </GlassCard>
        ))}
      </Reveal>
    </section>
  )
}
