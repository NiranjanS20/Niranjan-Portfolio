import { useCallback, useSyncExternalStore } from 'react'

export const FISH_IDS = ['about', 'projects', 'contact'] as const
export type FishId = (typeof FISH_IDS)[number]

const STORAGE_KEY = 'portfolio-fish'
const TOTAL_FISH = FISH_IDS.length
const COMPLETION_BUBBLE_MS = 6_000
const COMPLETION_TEXT = 'You found them all. Thanks for looking.'

interface FishStoreSnapshot {
  foundIds: readonly FishId[]
  completionNotice: string | null
}

function isFishId(value: unknown): value is FishId {
  return (
    typeof value === 'string' &&
    (FISH_IDS as readonly string[]).includes(value)
  )
}

function readStoredFish(): FishId[] {
  if (typeof window === 'undefined') {
    return []
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    const unique = new Set<FishId>()
    for (const item of parsed) {
      if (isFishId(item)) {
        unique.add(item)
      }
    }
    return Array.from(unique)
  } catch {
    return []
  }
}

function writeStoredFish(ids: readonly FishId[]): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Ignore storage failures
  }
}

let snapshot: FishStoreSnapshot = {
  foundIds: readStoredFish(),
  completionNotice: null,
}

let noticeTimerId: number | null = null
const listeners = new Set<() => void>()

function emitChange() {
  for (const listener of listeners) {
    listener()
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot(): FishStoreSnapshot {
  return snapshot
}

export function markFishFound(id: FishId): void {
  const alreadyFound = snapshot.foundIds.includes(id)
  if (alreadyFound && snapshot.foundIds.length < TOTAL_FISH) {
    return
  }

  const nextIds = alreadyFound ? snapshot.foundIds : [...snapshot.foundIds, id]
  if (!alreadyFound) {
    writeStoredFish(nextIds)
  }

  const justCompleted = !alreadyFound && nextIds.length === TOTAL_FISH
  if (justCompleted || (alreadyFound && nextIds.length === TOTAL_FISH)) {
    if (noticeTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(noticeTimerId)
    }
    snapshot = {
      foundIds: nextIds,
      completionNotice: COMPLETION_TEXT,
    }
    emitChange()
    if (typeof window !== 'undefined') {
      noticeTimerId = window.setTimeout(() => {
        noticeTimerId = null
        snapshot = {
          ...snapshot,
          completionNotice: null,
        }
        emitChange()
      }, COMPLETION_BUBBLE_MS)
    }
    return
  }

  snapshot = {
    ...snapshot,
    foundIds: nextIds,
  }
  emitChange()
}

export function useFishGame() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const isFound = useCallback(
    (id: FishId) => state.foundIds.includes(id),
    [state.foundIds],
  )

  return {
    foundIds: state.foundIds,
    count: state.foundIds.length,
    total: TOTAL_FISH,
    allFound: state.foundIds.length === TOTAL_FISH,
    completionNotice: state.completionNotice,
    isFound,
    findFish: markFishFound,
  }
}
