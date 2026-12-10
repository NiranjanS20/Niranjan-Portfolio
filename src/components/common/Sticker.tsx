import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StickerProps {
  children: ReactNode
  shape?: 'round' | 'star'
  rotate?: number
  className?: string
}

export function Sticker({
  children,
  shape = 'round',
  rotate = 4,
  className,
}: StickerProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center font-semibold uppercase tracking-wider',
        shape === 'star'
          ? 'sticker-star px-5 py-2.5 text-[10px] leading-none'
          : 'rounded-full px-2.5 py-0.5 text-[11px]',
        className,
      )}
      style={{
        backgroundColor: 'var(--theme-accent)',
        color: 'var(--theme-accent-foreground)',
        transform: `rotate(${rotate}deg)`,
        boxShadow: 'none',
      }}
    >
      {children}
    </span>
  )
}
