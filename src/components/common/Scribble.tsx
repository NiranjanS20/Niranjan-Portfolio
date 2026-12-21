import { useRef, type ReactNode } from 'react'
import { gsap } from '@/lib/gsap'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { cn } from '@/lib/utils'

interface ScribbleProps {
  children: ReactNode
  className?: string
  strokeColor?: string
}

export function Scribble({
  children,
  className,
  strokeColor = 'var(--theme-accent)',
}: ScribbleProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const prefersReducedMotion = useReducedMotion()

  useGsapContext(
    wrapperRef,
    () => {
      const path = pathRef.current
      const wrapper = wrapperRef.current
      if (!path || !wrapper) return

      const length = path.getTotalLength()
      gsap.set(path, {
        strokeDasharray: length,
        strokeDashoffset: length,
      })

      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 0.45,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 94%',
          once: true,
        },
      })
    },
    [prefersReducedMotion],
  )

  return (
    <span ref={wrapperRef} className={cn('relative inline-block', className)}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 10"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-1.5 left-0 h-2.5 w-full overflow-visible"
      >
        <path
          ref={pathRef}
          d="M2 6 C 35 1, 70 9, 102 4 C 132 0, 168 8, 198 3"
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}
