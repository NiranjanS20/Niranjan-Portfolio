export type BearSoundName =
  | 'purr'
  | 'grumble'
  | 'yawn'
  | 'sniff'
  | 'surprise'
  | 'happy'
  | 'brr'

export const BEAR_SOUND_FILES: Record<BearSoundName, string> = {
  purr: '/audio/bear/purr.mp3',
  grumble: '/audio/bear/grumble.mp3',
  yawn: '/audio/bear/yawn.mp3',
  sniff: '/audio/bear/sniff.mp3',
  surprise: '/audio/bear/surprise.mp3',
  happy: '/audio/bear/happy.mp3',
  brr: '/audio/bear/brr.mp3',
}

const SOUND_STORAGE_KEY = 'portfolio-sound'

let soundEnabled = readStoredSoundEnabled()
let hasUserInteracted = false
let interactionListenersAttached = false
const audioCache = new Map<BearSoundName, HTMLAudioElement>()
const failedSounds = new Set<BearSoundName>()

export function isSoundEnabled(): boolean {
  return soundEnabled
}

export function readStoredSoundEnabled(): boolean {
  if (typeof window === 'undefined') {
    return true
  }
  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY)
    return stored === null ? true : stored === 'on'
  } catch {
    return true
  }
}

export function writeStoredSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'on' : 'off')
  } catch {
    // Ignore storage access errors
  }
}

export function markUserInteracted(): void {
  hasUserInteracted = true
}

export function ensureInteractionListeners(): void {
  if (typeof window === 'undefined' || interactionListenersAttached) {
    return
  }
  interactionListenersAttached = true

  const onInteract = () => {
    hasUserInteracted = true
    window.removeEventListener('pointerdown', onInteract)
    window.removeEventListener('keydown', onInteract)
    window.removeEventListener('touchstart', onInteract)
  }

  window.addEventListener('pointerdown', onInteract, {
    passive: true,
    once: true,
  })
  window.addEventListener('keydown', onInteract, {
    passive: true,
    once: true,
  })
  window.addEventListener('touchstart', onInteract, {
    passive: true,
    once: true,
  })
}

function getOrCreateAudio(name: BearSoundName): HTMLAudioElement | null {
  if (typeof Audio === 'undefined' || failedSounds.has(name)) {
    return null
  }

  const existing = audioCache.get(name)
  if (existing) {
    return existing
  }

  try {
    const audio = new Audio(BEAR_SOUND_FILES[name])
    audio.preload = 'none'
    audio.volume = 0.45
    audio.addEventListener('error', () => {
      failedSounds.add(name)
      audioCache.delete(name)
    })
    audioCache.set(name, audio)
    return audio
  } catch {
    failedSounds.add(name)
    return null
  }
}

export function playSound(name: BearSoundName): void {
  if (!soundEnabled || !hasUserInteracted) {
    return
  }

  const audio = getOrCreateAudio(name)
  if (!audio) {
    return
  }

  try {
    audio.currentTime = 0
    const playResult = audio.play()
    if (playResult && typeof playResult.catch === 'function') {
      playResult.catch(() => {
        // Fail silently when playback is blocked or asset is missing
      })
    }
  } catch {
    // Fail silently
  }
}
