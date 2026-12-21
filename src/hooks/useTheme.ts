import { useEffect, useState } from 'react'
import {
  getThemeForHour,
  themes,
  type ThemeMode,
  type ThemeName,
} from '@/lib/themes'

const STORAGE_KEY = 'portfolio-theme-mode'
const VALID_MODES: ReadonlySet<string> = new Set([
  'auto',
  'morning',
  'afternoon',
  'evening',
  'night',
])

function readStoredMode(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'auto'
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored && VALID_MODES.has(stored)) {
      return stored as ThemeMode
    }
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions)
  }
  return 'auto'
}

function applyThemeToRoot(themeName: ThemeName): void {
  const { tokens } = themes[themeName]
  const root = document.documentElement

  root.style.setProperty('--theme-text-primary', tokens.textPrimary)
  root.style.setProperty('--theme-text-muted', tokens.textMuted)
  root.style.setProperty('--theme-text-shadow', tokens.textShadow)
  root.style.setProperty('--theme-name-color', tokens.nameColor)
  root.style.setProperty('--theme-name-shadow', tokens.nameShadow)
  root.style.setProperty('--theme-accent', tokens.accent)
  root.style.setProperty('--theme-accent-foreground', tokens.accentForeground)
  root.style.setProperty('--theme-glass-tint', tokens.glassTint)
  root.style.setProperty('--theme-glass-border', tokens.glassBorder)
  root.style.setProperty('--theme-glass-border-hover', tokens.glassBorderHover)
  root.classList.toggle('dark', tokens.isDark)
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(readStoredMode)
  const [autoTheme, setAutoTheme] = useState<ThemeName>(() =>
    getThemeForHour(new Date().getHours()),
  )

  const activeTheme: ThemeName = mode === 'auto' ? autoTheme : mode

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // Ignore storage write errors
    }
  }, [mode])

  useEffect(() => {
    if (mode !== 'auto') {
      return
    }

    const syncClockTheme = () => {
      const nextTheme = getThemeForHour(new Date().getHours())
      setAutoTheme((prev) => (prev === nextTheme ? prev : nextTheme))
    }

    syncClockTheme()
    const intervalId = window.setInterval(syncClockTheme, 60_000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [mode])

  useEffect(() => {
    applyThemeToRoot(activeTheme)
  }, [activeTheme])

  return { mode, setMode, activeTheme }
}
