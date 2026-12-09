import { Code2, ExternalLink, FolderKanban, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Badge } from '@/components/ui/badge'
import { PROJECTS, SECTION_HEADINGS } from '@/lib/portfolioData'

export function Projects() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="mx-auto w-full max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="projects-heading"
        title={SECTION_HEADINGS.projects}
        icon={FolderKanban}
      />

      <Reveal
        stagger
        y={30}
        scale={0.96}
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        {PROJECTS.map((project) => (
          <GlassCard
            key={project.id}
            as="article"
            className="flex flex-col justify-between p-6"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3
                    className="text-lg font-semibold tracking-tight sm:text-xl"
                    style={{ color: 'var(--theme-text-primary)' }}
                  >
                    {project.name}
                  </h3>
                  {project.subtitle && (
                    <p
                      className="mt-0.5 text-xs font-medium sm:text-sm"
                      style={{ color: 'var(--theme-text-muted)' }}
                    >
                      {project.subtitle}
                    </p>
                  )}
                </div>

                {project.featured && (
                  <Badge
                    className="shrink-0 gap-1 rounded-xl px-2.5 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--theme-accent)',
                      color: 'var(--theme-accent-foreground)',
                    }}
                  >
                    <Sparkles className="size-3" aria-hidden="true" />
                    <span>Featured</span>
                  </Badge>
                )}
              </div>

              <p
                className="mt-3 text-sm leading-relaxed"
                style={{ color: 'var(--theme-text-muted)' }}
              >
                {project.description}
              </p>

              {project.metrics && project.metrics.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.metrics.map((metric) => (
                    <Badge
                      key={metric}
                      variant="outline"
                      className="rounded-xl px-2.5 py-0.5 text-xs font-medium whitespace-normal"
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

            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <Badge
                    key={tech}
                    variant="secondary"
                    className="rounded-xl px-2.5 py-0.5 text-xs font-medium"
                  >
                    {tech}
                  </Badge>
                ))}
              </div>

              <div
                className="border-t pt-3"
                style={{ borderColor: 'var(--theme-glass-border)' }}
              >
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${project.name} on GitHub`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
                  style={{ color: 'var(--theme-accent)' }}
                >
                  <Code2 className="size-4" aria-hidden="true" />
                  <span>GitHub</span>
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </GlassCard>
        ))}
      </Reveal>
    </section>
  )
}
