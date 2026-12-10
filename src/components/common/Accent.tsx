import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AccentProps {
  as?: ElementType
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Accent({
  as: Component = 'span',
  className,
  style,
  children,
}: AccentProps) {
  return (
    <Component
      className={cn('font-normal', className)}
      style={{
        fontFamily: 'var(--font-accent)',
        color: 'var(--theme-accent)',
        ...style,
      }}
    >
      {children}
    </Component>
  )
}
