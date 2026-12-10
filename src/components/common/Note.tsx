import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface NoteProps {
  as?: ElementType
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Note({
  as: Component = 'span',
  className,
  style,
  children,
}: NoteProps) {
  return (
    <Component
      className={cn('leading-snug tracking-wide', className)}
      style={{
        fontFamily: 'var(--font-note)',
        ...style,
      }}
    >
      {children}
    </Component>
  )
}
