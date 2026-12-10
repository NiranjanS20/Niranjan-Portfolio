import { BEAR_LINES, type BearLine, type BearLineId } from '@/lib/bearLines'
import { isSoundEnabled } from '@/lib/sfx'
import { isBearVisible } from '@/hooks/useBearVisibility'

export type ActiveSpeech = BearLine | null
type SpeechListener = (speech: ActiveSpeech) => void

const EVENT_COOLDOWN_MS = 20_000
const FALLBACK_DURATION_MS = 4_000

const NO_COOLDOWN_IDS = new Set<BearLineId>([
  'resume-click',
  'hello',
  'bye',
  'back',
])

const ONCE_PER_VISIT_IDS = new Set<BearLineId>([
  'contact-enter',
  'projects-enter',
])

const audioCache = new Map<BearLineId, HTMLAudioElement>()
const failedClips = new Set<BearLineId>()
const playedOnceIds = new Set<BearLineId>()
const lastPlayedAt = new Map<BearLineId, number>()
const listeners = new Set<SpeechListener>()

let currentSpeech: ActiveSpeech = null
let activeAudio: HTMLAudioElement | null = null
let activeFinishTimer: number | null = null
let activeCleanupAudioListeners: (() => void) | null = null

function notifyListeners(): void {
  for (const listener of listeners) {
    listener(currentSpeech)
  }
}

function clearTimersAndListeners(): void {
  if (activeFinishTimer !== null) {
    window.clearTimeout(activeFinishTimer)
    activeFinishTimer = null
  }
  if (activeCleanupAudioListeners) {
    activeCleanupAudioListeners()
    activeCleanupAudioListeners = null
  }
}

function finishCurrentSpeech(): void {
  clearTimersAndListeners()
  if (activeAudio) {
    try {
      activeAudio.pause()
      activeAudio.currentTime = 0
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null
  }
  if (currentSpeech !== null) {
    currentSpeech = null
    notifyListeners()
  }
}

export function stopAllLines(): void {
  finishCurrentSpeech()
}

export function getActiveSpeech(): ActiveSpeech {
  return currentSpeech
}

export function subscribeSpeech(listener: SpeechListener): () => void {
  listeners.add(listener)
  listener(currentSpeech)
  return () => {
    listeners.delete(listener)
  }
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function getOrCreateVoiceAudio(line: BearLine): HTMLAudioElement | null {
  if (typeof Audio === 'undefined' || failedClips.has(line.id)) {
    return null
  }
  const existing = audioCache.get(line.id)
  if (existing) {
    return existing
  }

  try {
    const audio = new Audio(`/audio/bear/${line.file}`)
    audio.preload = 'none'
    audio.volume = 0.72
    audio.addEventListener('error', () => {
      failedClips.add(line.id)
      audioCache.delete(line.id)
    })
    audioCache.set(line.id, audio)
    return audio
  } catch {
    failedClips.add(line.id)
    return null
  }
}

export function playLine(id: BearLineId): boolean {
  const line = BEAR_LINES[id]
  if (!line) {
    return false
  }

  if (!isSoundEnabled()) {
    return false
  }

  if (!isBearVisible() && id !== 'bye') {
    return false
  }

  if (line.hoverBased && getPrefersReducedMotion()) {
    return false
  }

  // Never overlap: skip new line if one is currently active
  if (currentSpeech !== null) {
    return false
  }

  const isOncePerVisit = Boolean(line.hoverBased) || ONCE_PER_VISIT_IDS.has(id)
  if (isOncePerVisit && playedOnceIds.has(id)) {
    return false
  }

  const now = Date.now()
  if (!isOncePerVisit && !NO_COOLDOWN_IDS.has(id)) {
    const prev = lastPlayedAt.get(id)
    if (prev !== undefined && now - prev < EVENT_COOLDOWN_MS) {
      return false
    }
  }

  if (isOncePerVisit) {
    playedOnceIds.add(id)
  } else {
    lastPlayedAt.set(id, now)
  }

  currentSpeech = line
  notifyListeners()

  activeFinishTimer = window.setTimeout(() => {
    finishCurrentSpeech()
  }, FALLBACK_DURATION_MS)

  const audio = getOrCreateVoiceAudio(line)
  if (!audio) {
    return true
  }

  activeAudio = audio

  const onEnded = () => {
    finishCurrentSpeech()
  }

  const onPlayingOrMetadata = () => {
    if (
      activeFinishTimer !== null &&
      Number.isFinite(audio.duration) &&
      audio.duration > 0
    ) {
      window.clearTimeout(activeFinishTimer)
      activeFinishTimer = window.setTimeout(
        () => finishCurrentSpeech(),
        Math.ceil(audio.duration * 1000) + 250,
      )
    }
  }

  audio.addEventListener('ended', onEnded)
  audio.addEventListener('loadedmetadata', onPlayingOrMetadata)
  audio.addEventListener('playing', onPlayingOrMetadata)

  activeCleanupAudioListeners = () => {
    audio.removeEventListener('ended', onEnded)
    audio.removeEventListener('loadedmetadata', onPlayingOrMetadata)
    audio.removeEventListener('playing', onPlayingOrMetadata)
  }

  try {
    audio.currentTime = 0
    const playPromise = audio.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Keep the 4s fallback timer so speech bubble and mood finish gracefully
      })
    }
  } catch {
    // Keep the 4s fallback timer
  }

  return true
}
