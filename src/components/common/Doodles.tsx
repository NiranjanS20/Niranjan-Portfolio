import { cn } from '@/lib/utils'

export type DoodleVariant = 'paw' | 'snowflake' | 'star'

interface DoodleProps {
  variant: DoodleVariant
  className?: string
  showOnMobile?: boolean
  size?: number
}

export function Doodle({
  variant,
  className,
  showOnMobile = false,
  size = 44,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="var(--theme-text-muted)"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        'pointer-events-none select-none opacity-30',
        showOnMobile ? 'block' : 'hidden sm:block',
        className,
      )}
    >
      {variant === 'paw' && (
        <>
          <ellipse cx="24" cy="30" rx="8.5" ry="7" />
          <ellipse cx="12" cy="18" rx="3" ry="4" transform="rotate(-18 12 18)" />
          <ellipse cx="20" cy="12" rx="3" ry="4" transform="rotate(-6 20 12)" />
          <ellipse cx="29" cy="12" rx="3" ry="4" transform="rotate(8 29 12)" />
          <ellipse cx="37" cy="18" rx="3" ry="4" transform="rotate(20 37 18)" />
        </>
      )}
      {variant === 'snowflake' && (
        <>
          <line x1="24" y1="6" x2="24" y2="42" />
          <line x1="8.4" y1="15" x2="39.6" y2="33" />
          <line x1="39.6" y1="15" x2="8.4" y2="33" />
          <path d="M20 10 L24 14 L28 10" />
          <path d="M20 38 L24 34 L28 38" />
          <path d="M12 12 L15 17 L10 19" />
          <path d="M36 36 L33 31 L38 29" />
          <path d="M38 19 L33 17 L36 12" />
          <path d="M10 29 L15 31 L12 36" />
        </>
      )}
      {variant === 'star' && (
        <path d="M24 6 L28.5 18.5 L42 20 L31.5 29 L34.5 42 L24 35 L13.5 42 L16.5 29 L6 20 L19.5 18.5 Z" />
      )}
    </svg>
  )
}
