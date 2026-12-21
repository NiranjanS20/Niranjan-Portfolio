import { GraduationCap } from 'lucide-react'
import { Display } from '@/components/common/Display'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Badge } from '@/components/ui/badge'
import { EDUCATION, SECTION_HEADINGS } from '@/lib/portfolioData'

export function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="education-heading"
        title={SECTION_HEADINGS.education}
        icon={GraduationCap}
      />

      <Reveal stagger className="space-y-6">
        {EDUCATION.map((item) => (
          <GlassCard key={item.id} as="article" className="p-6 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Display
                  as="h3"
                  className="text-base font-semibold sm:text-lg"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {item.degree}
                </Display>
                <p
                  className="mt-1 text-sm font-medium sm:text-base"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {item.institution}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <Badge
                  variant="secondary"
                  className="h-auto max-w-full rounded-xl px-3 py-1 text-left text-xs font-medium whitespace-normal sm:text-sm"
                >
                  {item.period}
                </Badge>
                <Badge
                  className="h-auto max-w-full rounded-xl px-3 py-1 text-left text-xs font-semibold whitespace-normal sm:text-sm"
                  style={{
                    backgroundColor: 'var(--theme-accent)',
                    color: 'var(--theme-accent-foreground)',
                  }}
                >
                  {item.grade}
                </Badge>
              </div>
            </div>
          </GlassCard>
        ))}
      </Reveal>
    </section>
  )
}
