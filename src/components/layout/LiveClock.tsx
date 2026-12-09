import { useEffect, useState } from 'react'

function formatLocalTime(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function LiveClock() {
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    const updateTime = () => {
      setNow(new Date())
    }

    updateTime()
    const intervalId = window.setInterval(updateTime, 1000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [])

  return (
    <time
      dateTime={now.toISOString()}
      aria-label="Current local time"
      className="glass inline-flex h-8 shrink-0 items-center gap-1.5 px-2.5 text-xs font-medium whitespace-nowrap tabular-nums sm:h-9 sm:px-3 sm:text-sm"
      style={{ color: 'var(--theme-text-primary)' }}
    >
      <span
        aria-hidden="true"
        className="hidden size-1.5 rounded-full min-[380px]:inline-block"
        style={{ backgroundColor: 'var(--theme-accent)' }}
      />
      <span>{formatLocalTime(now)}</span>
    </time>
  )
}
