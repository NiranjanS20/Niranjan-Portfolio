import type { CSSProperties, ElementType, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface DisplayProps {
  as?: ElementType
  id?: string
  shadow?: boolean
  className?: string
  style?: CSSProperties
  children: ReactNode
}

export function Display({
  as: Component = 'span',
  id,
  shadow = false,
  className,
  style,
  children,
}: DisplayProps) {
  return (
    <Component
      id={id}
      className={cn('tracking-tight', className)}
      style={{
        fontFamily: 'var(--font-display)',
        ...(shadow ? { textShadow: 'var(--theme-text-shadow)' } : undefined),
        ...style,
      }}
    >
      {children}
    </Component>
  )
}
