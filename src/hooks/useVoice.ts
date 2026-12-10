import { useCallback, useEffect, useState } from 'react'
import type { BearLine, BearLineId } from '@/lib/bearLines'
import { isSoundEnabled } from '@/lib/sfx'
import { isBearVisible } from '@/hooks/useBearVisibility'

type VoiceModule = typeof import('@/lib/voice')

const HOVER_DELAY_MS = 400
const hoverTimers = new Map<BearLineId, number>()
let voiceModulePromise: Promise<VoiceModule> | null = null

function loadVoiceModule(): Promise<VoiceModule> {
  if (!voiceModulePromise) {
    voiceModulePromise = import('@/lib/voice')
  }
  return voiceModulePromise
}

function isFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(pointer: fine)').matches
}

function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export async function triggerBearLine(
  id: BearLineId,
  options?: { allowWhileHiding?: boolean },
): Promise<boolean> {
  if (!isSoundEnabled()) {
    return false
  }
  if (!options?.allowWhileHiding && !isBearVisible()) {
    return false
  }
  const mod = await loadVoiceModule()
  return mod.playLine(id)
}

export function scheduleHoverBearLine(id: BearLineId): void {
  if (!isSoundEnabled() || !isBearVisible()) {
    return
  }
  if (!isFinePointer() || isReducedMotion()) {
    return
  }

  cancelHoverBearLine(id)
  const timerId = window.setTimeout(() => {
    hoverTimers.delete(id)
    void triggerBearLine(id)
  }, HOVER_DELAY_MS)
  hoverTimers.set(id, timerId)
}

export function cancelHoverBearLine(id: BearLineId): void {
  const existing = hoverTimers.get(id)
  if (existing !== undefined) {
    window.clearTimeout(existing)
    hoverTimers.delete(id)
  }
}

export async function stopBearLines(): Promise<void> {
  if (!voiceModulePromise) {
    return
  }
  const mod = await voiceModulePromise
  mod.stopAllLines()
}

export function useVoice() {
  const playLine = useCallback((id: BearLineId) => {
    void triggerBearLine(id)
  }, [])

  const scheduleHoverLine = useCallback((id: BearLineId) => {
    scheduleHoverBearLine(id)
  }, [])

  const cancelHoverLine = useCallback((id: BearLineId) => {
    cancelHoverBearLine(id)
  }, [])

  return { playLine, scheduleHoverLine, cancelHoverLine }
}

export function useActiveSpeech(soundEnabled: boolean): BearLine | null {
  const [speech, setSpeech] = useState<BearLine | null>(null)

  useEffect(() => {
    if (!soundEnabled) {
      void stopBearLines()
      return
    }

    let unsubscribe: (() => void) | null = null
    let cancelled = false

    void loadVoiceModule().then((mod) => {
      if (cancelled) {
        return
      }
      unsubscribe = mod.subscribeSpeech((nextSpeech) => {
        setSpeech(nextSpeech)
      })
    })

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [soundEnabled])

  return soundEnabled ? speech : null
}
