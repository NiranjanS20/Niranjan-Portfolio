import { useEffect, useState } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const PAUSE_DURATION_MS = 1800

export function useTypewriter(
  strings: readonly string[],
  typingSpeed = 65,
  deletingSpeed = 35,
  enabled = true,
): string {
  const prefersReducedMotion = useReducedMotion()
  const [stringIndex, setStringIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion || !enabled || strings.length === 0) {
      return
    }

    const currentString = strings[stringIndex % strings.length] ?? ''

    if (!isDeleting && charIndex < currentString.length) {
      const timeoutId = window.setTimeout(() => {
        setCharIndex((prev) => prev + 1)
      }, typingSpeed)
      return () => window.clearTimeout(timeoutId)
    }

    if (!isDeleting && charIndex === currentString.length) {
      const timeoutId = window.setTimeout(() => {
        setIsDeleting(true)
      }, PAUSE_DURATION_MS)
      return () => window.clearTimeout(timeoutId)
    }

    if (isDeleting && charIndex > 0) {
      const timeoutId = window.setTimeout(() => {
        setCharIndex((prev) => prev - 1)
      }, deletingSpeed)
      return () => window.clearTimeout(timeoutId)
    }

    const timeoutId = window.setTimeout(() => {
      setIsDeleting(false)
      setStringIndex((prev) => (prev + 1) % strings.length)
    }, typingSpeed)

    return () => window.clearTimeout(timeoutId)
  }, [
    strings,
    stringIndex,
    charIndex,
    isDeleting,
    typingSpeed,
    deletingSpeed,
    enabled,
    prefersReducedMotion,
  ])

  if (strings.length === 0) {
    return ''
  }

  if (prefersReducedMotion) {
    return strings[0] ?? ''
  }

  if (!enabled) {
    return ''
  }

  const activeString = strings[stringIndex % strings.length] ?? ''
  return activeString.slice(0, charIndex)
}
