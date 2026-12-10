import { markFishFound, useFishGame, type FishId } from '@/hooks/useFishGame'
import { cn } from '@/lib/utils'

interface HiddenFishProps {
  fishId: FishId
  className?: string
}

export function HiddenFish({ fishId, className }: HiddenFishProps) {
  const { isFound } = useFishGame()
  const found = isFound(fishId)

  return (
    <button
      type="button"
      aria-label="Hidden fish"
      aria-pressed={found}
      data-fish-id={fishId}
      data-fish-found={found}
      onClick={() => markFishFound(fishId)}
      title={found ? 'Fish found!' : 'A hidden fish for Polly'}
      className={cn(
        'pointer-events-auto inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-transparent p-1 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]',
        found ? 'opacity-100' : 'opacity-55 hover:opacity-90',
        className,
      )}
      style={{
        color: found ? 'var(--theme-accent)' : 'var(--theme-text-muted)',
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 32 20"
        width={22}
        height={14}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M23 10c-3.5-4.5-8.5-6.5-14-4.5C5.5 6.8 3 9 2 10c1 1 3.5 3.2 7 4.5 5.5 2 10.5 0 14-4.5Z" />
        <path d="M23 10l6-4.5v9L23 10Z" fill={found ? 'currentColor' : 'none'} />
        <circle cx="8" cy="9.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    </button>
  )
}
