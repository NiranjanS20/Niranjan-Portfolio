import type { LucideIcon } from 'lucide-react'
import { Reveal } from '@/components/common/Reveal'

interface SectionHeaderProps {
  id: string
  title: string
  icon: LucideIcon
}

export function SectionHeader({ id, title, icon: Icon }: SectionHeaderProps) {
  return (
    <Reveal className="mb-8">
      <div className="glass inline-flex items-center gap-3 px-4 py-2">
        <span
          aria-hidden="true"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl"
          style={{
            color: 'var(--theme-accent)',
          }}
        >
          <Icon className="size-5" />
        </span>
        <h2
          id={id}
          className="text-xl font-bold tracking-tight sm:text-2xl"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          {title}
        </h2>
      </div>
    </Reveal>
  )
}
