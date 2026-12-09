import { useLayoutEffect, type DependencyList, type RefObject } from 'react'
import { gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useReducedMotion'

export function useGsapContext(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (context: gsap.Context) => void,
  deps: DependencyList = [],
): void {
  const prefersReducedMotion = useReducedMotion()

  useLayoutEffect(() => {
    if (prefersReducedMotion || !scopeRef.current) {
      return
    }

    const ctx = gsap.context((self) => {
      setup(self)
    }, scopeRef)

    return () => {
      ctx.revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion, scopeRef, ...deps])
}
