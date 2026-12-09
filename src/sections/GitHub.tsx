import { useState } from 'react'
import { ExternalLink, GitBranch } from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { GITHUB_DATA, type GitHubStatCard } from '@/lib/portfolioData'

function StatsImageCard({
  card,
  profileUrl,
  fallbackLabel,
}: {
  card: GitHubStatCard
  profileUrl: string
  fallbackLabel: string
}) {
  const [hasError, setHasError] = useState(false)

  return (
    <GlassCard
      as="article"
      className={`flex min-h-[160px] flex-col items-center justify-center overflow-hidden p-4 ${
        card.wide ? 'md:col-span-2' : ''
      }`}
    >
      {hasError ? (
        <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
          <p
            className="text-sm font-medium"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            {card.title}
          </p>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
            style={{ color: 'var(--theme-accent)' }}
          >
            <span>{fallbackLabel}</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      ) : (
        <img
          src={card.src}
          alt={card.alt}
          width={card.width}
          height={card.height}
          loading="lazy"
          onError={() => setHasError(true)}
          className="h-auto max-w-full rounded-xl object-contain"
        />
      )}
    </GlassCard>
  )
}

export function GitHub() {
  return (
    <section
      id="github"
      aria-labelledby="github-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="github-heading"
        title={GITHUB_DATA.heading}
        icon={GitBranch}
      />

      <div className="mb-6">
        <p
          className="glass inline-block px-4 py-2 text-sm font-medium sm:text-base"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          {GITHUB_DATA.introPrefix}{' '}
          <a
            href={GITHUB_DATA.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
            style={{ color: 'var(--theme-accent)' }}
          >
            <span>@{GITHUB_DATA.username}</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
          .
        </p>
      </div>

      <Reveal stagger className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {GITHUB_DATA.cards.map((card) => (
          <StatsImageCard
            key={card.id}
            card={card}
            profileUrl={GITHUB_DATA.profileUrl}
            fallbackLabel={GITHUB_DATA.fallbackLabel}
          />
        ))}
      </Reveal>

      <div className="mt-6 flex justify-center">
        <a
          href={GITHUB_DATA.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="glass inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--theme-glass-border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] motion-reduce:hover:translate-y-0"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          <span>{GITHUB_DATA.fallbackLabel}</span>
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
