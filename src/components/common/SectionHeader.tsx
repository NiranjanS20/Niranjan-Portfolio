import type { LucideIcon } from 'lucide-react'
import { Accent } from '@/components/common/Accent'
import { Display } from '@/components/common/Display'
import { Reveal } from '@/components/common/Reveal'
import { Scribble } from '@/components/common/Scribble'

interface SectionHeaderProps {
  id: string
  title: string
  icon: LucideIcon
  accentWord?: string
}

function renderTitleWithAccent(title: string, accentWord?: string) {
  const target = accentWord ?? title
  const idx = title.indexOf(target)
  if (idx === -1) {
    return (
      <Scribble>
        <Accent>{title}</Accent>
      </Scribble>
    )
  }

  const before = title.slice(0, idx)
  const after = title.slice(idx + target.length)

  return (
    <>
      {before}
      <Scribble>
        <Accent>{target}</Accent>
      </Scribble>
      {after}
    </>
  )
}

export function SectionHeader({
  id,
  title,
  icon: Icon,
  accentWord,
}: SectionHeaderProps) {
  return (
    <Reveal className="mb-8">
      <div className="glass inline-flex max-w-full flex-wrap items-center gap-3 px-5 py-3">
        <span
          aria-hidden="true"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: 'var(--theme-accent)',
          }}
        >
          <Icon className="size-5 sm:size-6" />
        </span>
        <Display
          as="h2"
          id={id}
          shadow
          className="text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          {renderTitleWithAccent(title, accentWord)}
        </Display>
      </div>
    </Reveal>
  )
}
