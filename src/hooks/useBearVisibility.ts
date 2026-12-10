import { useCallback, useEffect, useState } from 'react'

const BEAR_VISIBLE_KEY = 'portfolio-bear-visible'

let bearVisibleState = readStoredVisibility()

export function isBearVisible(): boolean {
  return bearVisibleState
}

function readStoredVisibility(): boolean {
  if (typeof window === 'undefined') {
    return true
  }
  try {
    const stored = window.localStorage.getItem(BEAR_VISIBLE_KEY)
    if (stored === 'false') {
      return false
    }
    if (stored === 'true') {
      return true
    }
  } catch {
    // Ignore storage access errors
  }
  return true
}

export function setStoredBearVisible(visible: boolean): void {
  bearVisibleState = visible
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(BEAR_VISIBLE_KEY, String(visible))
  } catch {
    // Ignore storage write errors
  }
}

export function useBearVisibility() {
  const [visible, setVisible] = useState<boolean>(readStoredVisibility)

  useEffect(() => {
    setStoredBearVisible(visible)
  }, [visible])

  const toggle = useCallback(() => {
    setVisible((prev) => {
      const next = !prev
      setStoredBearVisible(next)
      return next
    })
  }, [])

  return { visible, toggle, setVisible }
}
