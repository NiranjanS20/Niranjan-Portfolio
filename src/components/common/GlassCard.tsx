import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type GlassCardElement = 'div' | 'section' | 'article'

interface GlassCardProps extends HTMLAttributes<HTMLElement> {
  as?: GlassCardElement
  className?: string
  children: ReactNode
}

export function GlassCard({
  as = 'div',
  className,
  children,
  ...props
}: GlassCardProps) {
  const Component = as

  return (
    <Component
      className={cn(
        'glass transition-[transform,border-color,background-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-[var(--theme-glass-border-hover)] motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  )
}
