import { useRef, type ReactNode } from 'react'
import { useGsapContext } from '@/hooks/useGsapContext'
import { gsap } from '@/lib/gsap'

interface RevealProps {
  children: ReactNode
  className?: string
  stagger?: boolean | number
  y?: number
  scale?: number
  duration?: number
}

const DEFAULT_STAGGER = 0.12

export function Reveal({
  children,
  className,
  stagger,
  y = 40,
  scale = 1,
  duration = 0.8,
}: RevealProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useGsapContext(
    containerRef,
    () => {
      const container = containerRef.current
      if (!container) {
        return
      }

      const useStagger = stagger !== undefined && stagger !== false
      const staggerAmount =
        typeof stagger === 'number' ? stagger : DEFAULT_STAGGER
      const targets = useStagger
        ? Array.from(container.children)
        : container

      if (Array.isArray(targets) && targets.length === 0) {
        return
      }

      gsap.from(targets, {
        y,
        opacity: 0,
        ...(scale !== 1 ? { scale } : {}),
        duration,
        ease: 'power2.out',
        clearProps: 'transform',
        ...(useStagger ? { stagger: staggerAmount } : {}),
        scrollTrigger: {
          trigger: container,
          start: 'top 85%',
          once: true,
        },
      })
    },
    [stagger, y, scale, duration],
  )

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  )
}
