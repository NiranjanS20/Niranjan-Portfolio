import { GOAL_LEFT, GOAL_RIGHT, GOAL_WIDTH, GOAL_Y, type WallConfig } from './seededRng'

export const BALL_RADIUS = 9
export const POST_RADIUS = 5.5
export const WALL_PLAYER_RADIUS = 10.5
export const KEEPER_HALF_WIDTH = 17
export const KEEPER_RADIUS = 11

export const PHYSICS_DT = 1 / 120
export const AIR_DRAG = 0.62
export const MAGNUS_STRENGTH = 0.88
export const MIN_LAUNCH_SPEED = 240
export const MAX_LAUNCH_SPEED = 780

export interface BallState {
  x: number
  y: number
  vx: number
  vy: number
  spin: number
  active: boolean
  elapsed: number
  hitPost: boolean
  deflectedByWall: boolean
  deflectedByKeeper: boolean
}

export interface Point2D {
  x: number
  y: number
}

export interface CollisionHit {
  x: number
  y: number
  nx: number
  ny: number
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function stepBallKinematics(
  ball: Pick<BallState, 'x' | 'y' | 'vx' | 'vy' | 'spin'>,
  windAx: number,
  dt: number,
): void {
  const speed = Math.hypot(ball.vx, ball.vy)
  if (speed > 0.001) {
    // Magnus acceleration perpendicular to velocity: +spin curls right when moving toward goal (-y)
    const perpX = -ball.vy / speed
    const perpY = ball.vx / speed
    const magnusAccel = ball.spin * MAGNUS_STRENGTH * speed
    ball.vx += (perpX * magnusAccel + windAx) * dt
    ball.vy += perpY * magnusAccel * dt
  } else {
    ball.vx += windAx * dt
  }

  const dragFactor = Math.exp(-AIR_DRAG * dt)
  ball.vx *= dragFactor
  ball.vy *= dragFactor

  ball.x += ball.vx * dt
  ball.y += ball.vy * dt
}

export function computePreviewArc(
  startX: number,
  startY: number,
  vx0: number,
  vy0: number,
  spin: number,
  windAx: number,
): Point2D[] {
  const sim = { x: startX, y: startY, vx: vx0, vy: vy0, spin }
  const points: Point2D[] = [{ x: startX, y: startY }]
  // Simulate first ~35% of typical flight (~0.38s) cleanly
  const totalPreviewSteps = 46
  for (let i = 0; i < totalPreviewSteps; i++) {
    stepBallKinematics(sim, windAx, PHYSICS_DT)
    if (i % 2 === 1) {
      points.push({ x: sim.x, y: sim.y })
    }
    if (sim.y <= GOAL_Y) {
      break
    }
  }
  return points
}

export function closestPointOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): Point2D {
  const abx = bx - ax
  const aby = by - ay
  const lenSq = abx * abx + aby * aby
  if (lenSq <= 0.00001) {
    return { x: ax, y: ay }
  }
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1)
  return { x: ax + t * abx, y: ay + t * aby }
}

export function resolveCircleVsSegment(
  ball: BallState,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  segmentRadius: number,
  restitution: number,
): CollisionHit | null {
  const closest = closestPointOnSegment(ball.x, ball.y, ax, ay, bx, by)
  const dx = ball.x - closest.x
  const dy = ball.y - closest.y
  const dist = Math.hypot(dx, dy)
  const minDist = BALL_RADIUS + segmentRadius

  if (dist >= minDist) {
    return null
  }

  const nx = dist > 0.0001 ? dx / dist : 0
  const ny = dist > 0.0001 ? dy / dist : 1

  // Separate ball out of segment overlap
  ball.x = closest.x + nx * minDist
  ball.y = closest.y + ny * minDist

  const vn = ball.vx * nx + ball.vy * ny
  if (vn < 0) {
    ball.vx -= (1 + restitution) * vn * nx
    ball.vy -= (1 + restitution) * vn * ny
    // Dampen spin slightly on impact
    ball.spin *= 0.45
  }

  return { x: closest.x, y: closest.y, nx, ny }
}

export function getWallPillCenters(wall: WallConfig): Point2D[] {
  const centers: Point2D[] = []
  const halfSpan = ((wall.count - 1) * wall.spacing) / 2
  for (let i = 0; i < wall.count; i++) {
    centers.push({
      x: wall.x - halfSpan + i * wall.spacing,
      y: wall.y,
    })
  }
  return centers
}

export function getGoalPostSegments(): Array<[number, number, number, number]> {
  return [
    // Left post & net side frame
    [GOAL_LEFT, GOAL_Y, GOAL_LEFT, GOAL_Y - 26],
    // Right post & net side frame
    [GOAL_RIGHT, GOAL_Y, GOAL_RIGHT, GOAL_Y - 26],
  ]
}

export function predictBallInterceptX(
  ball: Pick<BallState, 'x' | 'y' | 'vx' | 'vy' | 'spin'>,
  windAx: number,
  targetY: number,
): number {
  const sim = { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy, spin: ball.spin }
  for (let i = 0; i < 160; i++) {
    stepBallKinematics(sim, windAx, PHYSICS_DT)
    if (sim.y <= targetY || sim.vy >= 0) {
      break
    }
  }
  return clamp(sim.x, GOAL_LEFT + 18, GOAL_RIGHT - 18)
}

export function isTopBinZone(impactX: number): boolean {
  const cornerWidth = GOAL_WIDTH * 0.25
  return (
    (impactX >= GOAL_LEFT && impactX <= GOAL_LEFT + cornerWidth) ||
    (impactX <= GOAL_RIGHT && impactX >= GOAL_RIGHT - cornerWidth)
  )
}
