import { useRef } from 'react'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap } from '@/lib/gsap'

interface CountUpProps {
  value: number
  suffix?: string
  decimals?: number
  className?: string
}

function formatNumber(val: number, decimals: number, suffix: string): string {
  return `${val.toFixed(decimals)}${suffix}`
}

export function CountUp({
  value,
  suffix = '',
  decimals = 0,
  className,
}: CountUpProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const displayRef = useRef<HTMLSpanElement>(null)
  const prefersReducedMotion = useReducedMotion()

  const finalText = formatNumber(value, decimals, suffix)

  useGsapContext(
    containerRef,
    () => {
      const displayEl = displayRef.current
      const triggerEl = containerRef.current
      if (!displayEl || !triggerEl) {
        return
      }

      const counter = { current: 0 }
      displayEl.textContent = formatNumber(0, decimals, suffix)

      gsap.to(counter, {
        current: value,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top 85%',
          once: true,
        },
        onUpdate: () => {
          displayEl.textContent = formatNumber(
            counter.current,
            decimals,
            suffix,
          )
        },
        onComplete: () => {
          displayEl.textContent = finalText
        },
      })
    },
    [value, suffix, decimals, finalText],
  )

  return (
    <span
      ref={containerRef}
      className={`inline-grid place-items-center tabular-nums ${className ?? ''}`}
    >
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {finalText}
      </span>
      <span
        ref={displayRef}
        className="col-start-1 row-start-1"
      >
        {prefersReducedMotion ? finalText : formatNumber(0, decimals, suffix)}
      </span>
    </span>
  )
}
