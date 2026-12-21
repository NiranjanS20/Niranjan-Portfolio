export interface WindVector {
  ax: number
  displaySpeed: number
  label: string
}

export interface WallConfig {
  x: number
  y: number
  count: number
  spacing: number
  width: number
}

export interface KeeperConfig {
  x: number
  y: number
  minX: number
  maxX: number
}

export interface ShotSetup {
  id: number
  ball: { x: number; y: number }
  wall: WallConfig
  keeper: KeeperConfig
  wind: WindVector
}

export interface DailyStats {
  streak: number
  lastCompletedDate: string | null
  bestDailyScore: number
}

export const PITCH_WIDTH = 640
export const PITCH_HEIGHT = 480
export const GOAL_Y = 58
export const GOAL_LEFT = 200
export const GOAL_RIGHT = 440
export const GOAL_WIDTH = GOAL_RIGHT - GOAL_LEFT

const DAILY_STATS_KEY = 'topbin-daily-stats'

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, (m || 1) - 1, d || 1)
  dt.setDate(dt.getDate() - 1)
  return getLocalDateKey(dt)
}

export function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createShotFromRng(id: number, rng: () => number, laneBias?: number): ShotSetup {
  const goalCenterX = (GOAL_LEFT + GOAL_RIGHT) / 2

  // Varied horizontal lane and realistic distance from goal
  const lanes = [-165, -85, 0, 85, 165]
  const baseLane = laneBias !== undefined ? lanes[laneBias % lanes.length] : (rng() - 0.5) * 340
  const ballX = Math.max(115, Math.min(PITCH_WIDTH - 115, goalCenterX + baseLane + (rng() - 0.5) * 48))
  const ballY = 335 + rng() * 72

  const wallCount = 2 + Math.floor(rng() * 3) // 2 to 4 pills
  const spacing = 26
  const width = (wallCount - 1) * spacing + 22

  // Place wall ~34% of the way from ball to goal, biased toward the nearest post
  const targetPostX = ballX < goalCenterX ? GOAL_LEFT + 34 : GOAL_RIGHT - 34
  const wallT = 0.34 + rng() * 0.06
  const wallX = ballX + (targetPostX - ballX) * wallT + (rng() - 0.5) * 14
  const wallY = ballY + (GOAL_Y - ballY) * wallT

  // Keeper starts shaded toward the far side opposite the wall
  const keeperSide = ballX <= goalCenterX ? 1 : -1
  const keeperX = goalCenterX + keeperSide * (24 + rng() * 36)

  // Wind lateral acceleration in logical px/s^2
  const windMag = 8 + rng() * 52
  const windDir = rng() < 0.5 ? -1 : 1
  const ax = windDir * windMag
  const displaySpeed = Number((windMag / 9.5).toFixed(1))

  return {
    id,
    ball: { x: ballX, y: ballY },
    wall: {
      x: Math.max(GOAL_LEFT - 55, Math.min(GOAL_RIGHT + 55, wallX)),
      y: wallY,
      count: wallCount,
      spacing,
      width,
    },
    keeper: {
      x: Math.max(GOAL_LEFT + 22, Math.min(GOAL_RIGHT - 22, keeperX)),
      y: GOAL_Y + 15,
      minX: GOAL_LEFT + 18,
      maxX: GOAL_RIGHT - 18,
    },
    wind: {
      ax,
      displaySpeed,
      label: windDir < 0 ? 'W' : 'E',
    },
  }
}

export function generateDailyShots(dateKey: string = getLocalDateKey()): ShotSetup[] {
  const rng = mulberry32(hashString(`topbin-${dateKey}`))
  const laneOrder = [0, 1, 2, 3, 4]
  for (let i = laneOrder.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = laneOrder[i]
    laneOrder[i] = laneOrder[j]
    laneOrder[j] = tmp
  }
  return laneOrder.map((lane, index) => createShotFromRng(index + 1, rng, lane))
}

export function generateRandomShot(shotNumber: number = 1): ShotSetup {
  return createShotFromRng(shotNumber, Math.random)
}

export function readDailyStats(): DailyStats {
  if (typeof window === 'undefined') {
    return { streak: 0, lastCompletedDate: null, bestDailyScore: 0 }
  }
  try {
    const raw = window.localStorage.getItem(DAILY_STATS_KEY)
    if (!raw) {
      return { streak: 0, lastCompletedDate: null, bestDailyScore: 0 }
    }
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) {
      return { streak: 0, lastCompletedDate: null, bestDailyScore: 0 }
    }
    const record = parsed as Partial<DailyStats>
    return {
      streak: typeof record.streak === 'number' && record.streak >= 0 ? record.streak : 0,
      lastCompletedDate:
        typeof record.lastCompletedDate === 'string' ? record.lastCompletedDate : null,
      bestDailyScore:
        typeof record.bestDailyScore === 'number' && record.bestDailyScore >= 0
          ? record.bestDailyScore
          : 0,
    }
  } catch {
    return { streak: 0, lastCompletedDate: null, bestDailyScore: 0 }
  }
}

export function recordDailyCompletion(
  score: number,
  dateKey: string = getLocalDateKey(),
): DailyStats {
  const current = readDailyStats()
  const yesterday = getPreviousDateKey(dateKey)

  let nextStreak = 1
  if (current.lastCompletedDate === dateKey) {
    nextStreak = Math.max(1, current.streak)
  } else if (current.lastCompletedDate === yesterday) {
    nextStreak = current.streak + 1
  }

  const next: DailyStats = {
    streak: nextStreak,
    lastCompletedDate: dateKey,
    bestDailyScore:
      current.lastCompletedDate === dateKey
        ? Math.max(current.bestDailyScore, score)
        : score,
  }

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage write errors
    }
  }
  return next
}
