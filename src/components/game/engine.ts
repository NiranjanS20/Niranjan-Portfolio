import {
  BALL_RADIUS,
  clamp,
  computePreviewArc,
  getGoalPostSegments,
  getWallPillCenters,
  isTopBinZone,
  KEEPER_HALF_WIDTH,
  KEEPER_RADIUS,
  MAX_LAUNCH_SPEED,
  MIN_LAUNCH_SPEED,
  PHYSICS_DT,
  POST_RADIUS,
  predictBallInterceptX,
  resolveCircleVsSegment,
  stepBallKinematics,
  WALL_PLAYER_RADIUS,
  type BallState,
  type Point2D,
} from './physics'
import {
  GOAL_LEFT,
  GOAL_RIGHT,
  GOAL_WIDTH,
  GOAL_Y,
  PITCH_HEIGHT,
  PITCH_WIDTH,
  type ShotSetup,
} from './seededRng'
import {
  playBlockThump,
  playKickThud,
  playNetSwish,
  playPostClink,
  playTopBinChime,
  unlockTopBinAudio,
} from './sound'

export type ShotOutcomeKind = 'top-bin' | 'goal' | 'saved' | 'blocked' | 'miss'

export interface ShotOutcome {
  kind: ShotOutcomeKind
  points: number
  isTopBin: boolean
  curvedAroundWall: boolean
  postAndIn: boolean
  label: string
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  radius: number
}

interface TrailPoint {
  x: number
  y: number
  alpha: number
}

export interface EngineCallbacks {
  onShotStart: () => void
  onShotResult: (result: ShotOutcome) => void
}

const NET_DEPTH = 32
const NET_COLS = 14
const NET_ROWS = 4
const WALL_JUMP_DELAY_S = 0.15
const KEEPER_REACTION_DELAY_S = 0.2
const KEEPER_MAX_SPEED = 245

export class TopBinEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private callbacks: EngineCallbacks
  private setup: ShotSetup
  private curve = 0

  private ball: BallState
  private keeperX: number
  private keeperTargetX: number
  private keeperY: number
  private keeperReacted = false

  private isDragging = false
  private dragPointerId: number | null = null
  private dragPoint: Point2D | null = null
  private previewPoints: Point2D[] = []

  private netRipple = 0
  private netRippleX = (GOAL_LEFT + GOAL_RIGHT) / 2
  private wallJumpOffset = 0
  private shotResolved = false
  private postSoundCooldown = 0
  private wallSoundPlayed = false
  private keeperSoundPlayed = false

  private particles: Particle[] = []
  private trail: TrailPoint[] = []

  private accentColor = '#10B981'
  private isDarkTheme = true

  private rafId: number | null = null
  private lastFrameMs = 0
  private physicsAccumulator = 0
  private resizeObserver: ResizeObserver | null = null
  private dpr = 1
  private cssScale = 1

  constructor(
    canvas: HTMLCanvasElement,
    initialSetup: ShotSetup,
    callbacks: EngineCallbacks,
  ) {
    const context = canvas.getContext('2d')
    if (!context) {
      throw new Error('Could not initialize 2D canvas context')
    }
    this.canvas = canvas
    this.ctx = context
    this.callbacks = callbacks
    this.setup = initialSetup
    this.ball = this.createRestingBall(initialSetup)
    this.keeperX = initialSetup.keeper.x
    this.keeperTargetX = initialSetup.keeper.x
    this.keeperY = initialSetup.keeper.y

    this.syncTheme()
    this.handleResize()
    this.bindEvents()
    this.startLoop()
  }

  private createRestingBall(setup: ShotSetup): BallState {
    return {
      x: setup.ball.x,
      y: setup.ball.y,
      vx: 0,
      vy: 0,
      spin: this.curve,
      active: false,
      elapsed: 0,
      hitPost: false,
      deflectedByWall: false,
      deflectedByKeeper: false,
    }
  }

  public syncTheme(): void {
    if (typeof document === 'undefined') return
    const styles = getComputedStyle(document.documentElement)
    const accent = styles.getPropertyValue('--theme-accent').trim()
    this.accentColor = accent || '#10B981'
    this.isDarkTheme = document.documentElement.classList.contains('dark')
  }

  public setCurve(nextCurve: number): void {
    this.curve = clamp(nextCurve, -1, 1)
    if (!this.ball.active) {
      this.ball.spin = this.curve
      this.recomputePreview()
    }
  }

  public loadShot(nextSetup: ShotSetup): void {
    this.setup = nextSetup
    this.ball = this.createRestingBall(nextSetup)
    this.keeperX = nextSetup.keeper.x
    this.keeperTargetX = nextSetup.keeper.x
    this.keeperY = nextSetup.keeper.y
    this.keeperReacted = false
    this.wallJumpOffset = 0
    this.netRipple = 0
    this.shotResolved = false
    this.postSoundCooldown = 0
    this.wallSoundPlayed = false
    this.keeperSoundPlayed = false
    this.isDragging = false
    this.dragPointerId = null
    this.dragPoint = null
    this.previewPoints = []
    this.trail = []
  }

  private handleResize = (): void => {
    const parent = this.canvas.parentElement
    const availableWidth = parent ? parent.clientWidth : 640
    const width = Math.max(240, availableWidth)
    const height = Math.round((width * PITCH_HEIGHT) / PITCH_WIDTH)
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.cssScale = width / PITCH_WIDTH

    this.canvas.style.width = `${width}px`
    this.canvas.style.height = `${height}px`
    this.canvas.width = Math.round(width * this.dpr)
    this.canvas.height = Math.round(height * this.dpr)
  }

  private toLogicalPoint(event: PointerEvent): Point2D {
    const rect = this.canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * PITCH_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * PITCH_HEIGHT,
    }
  }

  private onPointerDown = (event: PointerEvent): void => {
    unlockTopBinAudio()
    if (this.ball.active || this.shotResolved) {
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }
    const pt = this.toLogicalPoint(event)
    const dist = Math.hypot(pt.x - this.ball.x, pt.y - this.ball.y)
    // Allow generous grab radius around ball for comfortable touch & mouse aiming
    if (dist > 85) {
      return
    }
    this.isDragging = true
    this.dragPointerId = event.pointerId
    this.dragPoint = pt
    try {
      this.canvas.setPointerCapture(event.pointerId)
    } catch {
      // Ignore pointer capture errors
    }
    this.recomputePreview()
  }

  private onPointerMove = (event: PointerEvent): void => {
    if (!this.isDragging || event.pointerId !== this.dragPointerId) {
      return
    }
    this.dragPoint = this.toLogicalPoint(event)
    this.recomputePreview()
  }

  private onPointerUp = (event: PointerEvent): void => {
    if (!this.isDragging || event.pointerId !== this.dragPointerId) {
      return
    }
    try {
      if (this.canvas.hasPointerCapture(event.pointerId)) {
        this.canvas.releasePointerCapture(event.pointerId)
      }
    } catch {
      // Ignore release errors
    }

    const launch = this.computeLaunchVelocity()
    this.isDragging = false
    this.dragPointerId = null
    this.dragPoint = null
    this.previewPoints = []

    if (!launch) {
      return
    }

    this.ball.vx = launch.vx
    this.ball.vy = launch.vy
    this.ball.spin = this.curve
    this.ball.active = true
    this.ball.elapsed = 0
    this.keeperReacted = false
    playKickThud()
    this.callbacks.onShotStart()
  }

  private computeLaunchVelocity(): { vx: number; vy: number } | null {
    if (!this.dragPoint) return null
    // Slingshot: pull back from ball toward bottom to aim up toward goal
    const pullX = this.ball.x - this.dragPoint.x
    const pullY = this.ball.y - this.dragPoint.y
    const pullDist = Math.hypot(pullX, pullY)
    if (pullDist < 16) {
      return null
    }
    const maxPull = 120
    const clampedDist = Math.min(pullDist, maxPull)
    const powerRatio = clampedDist / maxPull
    const speed =
      MIN_LAUNCH_SPEED + powerRatio * (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED)

    const dirX = pullX / pullDist
    let dirY = pullY / pullDist
    // Clamp forward angle so accidental sideways pulls still travel up-pitch
    if (dirY > -0.22) {
      dirY = -0.22
      const norm = Math.hypot(dirX, dirY)
      return {
        vx: (dirX / norm) * speed,
        vy: (dirY / norm) * speed,
      }
    }

    return { vx: dirX * speed, vy: dirY * speed }
  }

  private recomputePreview(): void {
    const launch = this.computeLaunchVelocity()
    if (!launch) {
      this.previewPoints = []
      return
    }
    this.previewPoints = computePreviewArc(
      this.ball.x,
      this.ball.y,
      launch.vx,
      launch.vy,
      this.curve,
      this.setup.wind.ax,
    )
  }

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.onPointerDown)
    this.canvas.addEventListener('pointermove', this.onPointerMove)
    this.canvas.addEventListener('pointerup', this.onPointerUp)
    this.canvas.addEventListener('pointercancel', this.onPointerUp)

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(this.handleResize)
      this.resizeObserver.observe(this.canvas.parentElement)
    } else {
      window.addEventListener('resize', this.handleResize)
    }
  }

  private startLoop(): void {
    this.lastFrameMs = performance.now()
    const tick = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0, (now - this.lastFrameMs) / 1000))
      this.lastFrameMs = now
      this.update(rawDt)
      this.render()
      this.rafId = window.requestAnimationFrame(tick)
    }
    this.rafId = window.requestAnimationFrame(tick)
  }

  private emitSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5
      const speed = 55 + Math.random() * 145
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.2,
        color,
        radius: 1.6 + Math.random() * 1.6,
      })
    }
  }

  private finishShot(kind: ShotOutcomeKind, impactX: number): void {
    if (this.shotResolved) return
    this.shotResolved = true
    this.ball.active = false

    let points = 0
    let isTopBin = false
    const curvedAroundWall =
      (kind === 'goal' || kind === 'top-bin') && Math.abs(this.curve) >= 0.45
    const postAndIn = (kind === 'goal' || kind === 'top-bin') && this.ball.hitPost

    if (kind === 'goal' || kind === 'top-bin') {
      isTopBin = isTopBinZone(impactX)
      const resolvedKind: ShotOutcomeKind = isTopBin ? 'top-bin' : 'goal'
      points = isTopBin ? 100 : 60
      if (curvedAroundWall) points += 25
      if (postAndIn) points += 20

      this.netRipple = 1
      this.netRippleX = clamp(impactX, GOAL_LEFT + 8, GOAL_RIGHT - 8)
      playNetSwish()
      if (isTopBin) {
        playTopBinChime()
        this.emitSparks(impactX, GOAL_Y, '#10B981', 16)
      }

      const tags: string[] = [isTopBin ? 'TOP BIN +100' : 'GOAL +60']
      if (curvedAroundWall) tags.push('CURVE +25')
      if (postAndIn) tags.push('POST & IN +20')

      this.callbacks.onShotResult({
        kind: resolvedKind,
        points,
        isTopBin,
        curvedAroundWall,
        postAndIn,
        label: tags.join(' · '),
      })
      return
    }

    const label =
      kind === 'saved'
        ? 'SAVED BY KEEPER'
        : kind === 'blocked'
          ? 'BLOCKED BY WALL'
          : 'OFF TARGET'

    this.callbacks.onShotResult({
      kind,
      points: 0,
      isTopBin: false,
      curvedAroundWall: false,
      postAndIn: false,
      label,
    })
  }

  private stepPhysics(dt: number): void {
    if (this.netRipple > 0) {
      this.netRipple = Math.max(0, this.netRipple - dt * 1.4)
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.life += dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vx *= Math.exp(-3 * dt)
      p.vy *= Math.exp(-3 * dt)
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1)
      }
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].alpha -= dt * 2.4
      if (this.trail[i].alpha <= 0) {
        this.trail.splice(i, 1)
      }
    }

    if (!this.ball.active || this.shotResolved) {
      return
    }

    this.ball.elapsed += dt
    if (this.postSoundCooldown > 0) {
      this.postSoundCooldown = Math.max(0, this.postSoundCooldown - dt)
    }

    // Wall subtle jump 0.15s after strike
    if (this.ball.elapsed >= WALL_JUMP_DELAY_S) {
      const jumpT = Math.min(1, (this.ball.elapsed - WALL_JUMP_DELAY_S) / 0.35)
      this.wallJumpOffset = Math.sin(jumpT * Math.PI) * 5.5
    }

    // Adaptive keeper AI with 0.20s reaction delay
    if (this.ball.elapsed >= KEEPER_REACTION_DELAY_S) {
      if (!this.keeperReacted) {
        this.keeperReacted = true
        this.keeperTargetX = predictBallInterceptX(
          this.ball,
          this.setup.wind.ax,
          this.keeperY,
        )
      } else {
        // Fine-tune tracking slightly while ball approaches
        this.keeperTargetX = predictBallInterceptX(
          this.ball,
          this.setup.wind.ax,
          this.keeperY,
        )
      }

      const dx = this.keeperTargetX - this.keeperX
      const maxMove = KEEPER_MAX_SPEED * dt
      if (Math.abs(dx) <= maxMove) {
        this.keeperX = this.keeperTargetX
      } else {
        this.keeperX += Math.sign(dx) * maxMove
      }
      this.keeperX = clamp(
        this.keeperX,
        this.setup.keeper.minX,
        this.setup.keeper.maxX,
      )
    }

    const prevY = this.ball.y
    stepBallKinematics(this.ball, this.setup.wind.ax, dt)

    if (Math.floor(this.ball.elapsed * 120) % 2 === 0) {
      this.trail.push({ x: this.ball.x, y: this.ball.y, alpha: 0.65 })
    }

    // 1. Check goalposts (circle-vs-segment)
    for (const [ax, ay, bx, by] of getGoalPostSegments()) {
      const hit = resolveCircleVsSegment(this.ball, ax, ay, bx, by, POST_RADIUS, 0.72)
      if (hit) {
        this.ball.hitPost = true
        if (this.postSoundCooldown <= 0) {
          this.postSoundCooldown = 0.12
          playPostClink()
          this.emitSparks(hit.x, hit.y, '#FDE68A', 10)
        }
      }
    }

    // 2. Check defender wall (circle-vs-segment across wall pills + individual pill caps)
    const pills = getWallPillCenters(this.setup.wall)
    if (pills.length > 0 && !this.ball.deflectedByWall) {
      const first = pills[0]
      const last = pills[pills.length - 1]
      const wallHit = resolveCircleVsSegment(
        this.ball,
        first.x,
        first.y,
        last.x,
        last.y,
        WALL_PLAYER_RADIUS,
        0.52,
      )
      if (wallHit) {
        this.ball.deflectedByWall = true
        if (!this.wallSoundPlayed) {
          this.wallSoundPlayed = true
          playBlockThump()
          this.emitSparks(wallHit.x, wallHit.y, '#E2E8F0', 8)
        }
      }
    }

    // 3. Check goalkeeper capsule collision
    const keeperHit = resolveCircleVsSegment(
      this.ball,
      this.keeperX - KEEPER_HALF_WIDTH,
      this.keeperY,
      this.keeperX + KEEPER_HALF_WIDTH,
      this.keeperY,
      KEEPER_RADIUS,
      0.58,
    )
    if (keeperHit) {
      this.ball.deflectedByKeeper = true
      if (!this.keeperSoundPlayed) {
        this.keeperSoundPlayed = true
        playBlockThump()
        this.emitSparks(keeperHit.x, keeperHit.y, '#10B981', 10)
      }
    }

    // 4. Goal check: crossing goal line cleanly between left and right posts
    if (
      prevY > GOAL_Y - 2 &&
      this.ball.y <= GOAL_Y - 2 &&
      this.ball.x >= GOAL_LEFT + BALL_RADIUS * 0.4 &&
      this.ball.x <= GOAL_RIGHT - BALL_RADIUS * 0.4
    ) {
      this.finishShot('goal', this.ball.x)
      return
    }

    // 5. Out-of-bounds or ball stalled termination
    const speed = Math.hypot(this.ball.vx, this.ball.vy)
    const outOfBounds =
      this.ball.y < GOAL_Y - NET_DEPTH - 16 ||
      this.ball.y > PITCH_HEIGHT + 24 ||
      this.ball.x < -24 ||
      this.ball.x > PITCH_WIDTH + 24

    if (outOfBounds || (this.ball.elapsed > 0.35 && speed < 32)) {
      if (this.ball.deflectedByKeeper) {
        this.finishShot('saved', this.ball.x)
      } else if (this.ball.deflectedByWall) {
        this.finishShot('blocked', this.ball.x)
      } else {
        this.finishShot('miss', this.ball.x)
      }
    }
  }

  private update(rawDt: number): void {
    this.physicsAccumulator += rawDt
    while (this.physicsAccumulator >= PHYSICS_DT) {
      this.stepPhysics(PHYSICS_DT)
      this.physicsAccumulator -= PHYSICS_DT
    }
  }

  private render(): void {
    const ctx = this.ctx
    const scale = this.dpr * this.cssScale
    ctx.save()
    ctx.scale(scale, scale)
    ctx.clearRect(0, 0, PITCH_WIDTH, PITCH_HEIGHT)

    // Semi-translucent dark-mode smoked-glass pitch so portfolio background syncs softly underneath
    ctx.fillStyle = this.isDarkTheme
      ? 'rgba(11, 13, 16, 0.80)'
      : 'rgba(11, 13, 16, 0.78)'
    ctx.fillRect(0, 0, PITCH_WIDTH, PITCH_HEIGHT)

    this.drawPitchLines(ctx)
    this.drawGoalFrameAndNet(ctx)
    this.drawPreviewArc(ctx)
    this.drawSlingshotGuide(ctx)
    this.drawWall(ctx)
    this.drawKeeper(ctx)
    this.drawTrail(ctx)
    this.drawBall(ctx)
    this.drawParticles(ctx)

    ctx.restore()
  }

  private drawPitchLines(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
    ctx.lineWidth = 1.25

    // Outer touchline / byline inset
    ctx.strokeRect(24, GOAL_Y, PITCH_WIDTH - 48, PITCH_HEIGHT - GOAL_Y - 18)

    // 18-yard penalty area (angled top-down broadcast proportions)
    const boxLeft = 120
    const boxRight = 520
    const boxHeight = 165
    ctx.strokeRect(boxLeft, GOAL_Y, boxRight - boxLeft, boxHeight)

    // 6-yard goal area
    ctx.strokeRect(GOAL_LEFT - 18, GOAL_Y, GOAL_WIDTH + 36, 56)

    // Penalty spot & D-arc
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'
    ctx.beginPath()
    ctx.arc(PITCH_WIDTH / 2, GOAL_Y + 116, 2.5, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.arc(PITCH_WIDTH / 2, GOAL_Y + 116, 68, 0.23 * Math.PI, 0.77 * Math.PI)
    ctx.stroke()

    // Subtle emerald top-bin target corners (25% outer wings)
    const cornerWidth = GOAL_WIDTH * 0.25
    ctx.fillStyle = this.isDragging
      ? 'rgba(16, 185, 129, 0.18)'
      : 'rgba(16, 185, 129, 0.08)'
    ctx.fillRect(GOAL_LEFT, GOAL_Y - NET_DEPTH + 4, cornerWidth, NET_DEPTH - 4)
    ctx.fillRect(
      GOAL_RIGHT - cornerWidth,
      GOAL_Y - NET_DEPTH + 4,
      cornerWidth,
      NET_DEPTH - 4,
    )

    ctx.restore()
  }

  private drawGoalFrameAndNet(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    const netTop = GOAL_Y - NET_DEPTH

    // Animated net mesh
    ctx.strokeStyle =
      this.netRipple > 0
        ? `rgba(16, 185, 129, ${0.18 + this.netRipple * 0.42})`
        : 'rgba(255, 255, 255, 0.11)'
    ctx.lineWidth = 1

    for (let i = 0; i <= NET_COLS; i++) {
      const t = i / NET_COLS
      const x = GOAL_LEFT + t * GOAL_WIDTH
      const distFactor = Math.max(
        0,
        1 - Math.abs(x - this.netRippleX) / (GOAL_WIDTH * 0.45),
      )
      const wave =
        this.netRipple > 0
          ? Math.sin(this.netRipple * 16 + i) * 7 * this.netRipple * distFactor
          : 0
      ctx.beginPath()
      ctx.moveTo(x, GOAL_Y)
      ctx.quadraticCurveTo(x + wave * 0.6, (GOAL_Y + netTop) / 2, x + wave, netTop)
      ctx.stroke()
    }

    for (let r = 0; r <= NET_ROWS; r++) {
      const y = netTop + (r / NET_ROWS) * NET_DEPTH
      const ripplePull =
        this.netRipple > 0
          ? -Math.sin(this.netRipple * 14) * 6 * this.netRipple * (1 - r / NET_ROWS)
          : 0
      ctx.beginPath()
      ctx.moveTo(GOAL_LEFT, y)
      ctx.quadraticCurveTo(this.netRippleX, y + ripplePull, GOAL_RIGHT, y)
      ctx.stroke()
    }

    // Crossbar & goalposts crisp cue
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(GOAL_LEFT, GOAL_Y)
    ctx.lineTo(GOAL_LEFT, netTop)
    ctx.lineTo(GOAL_RIGHT, netTop)
    ctx.lineTo(GOAL_RIGHT, GOAL_Y)
    ctx.stroke()

    // Crossbar subtle top-down glow line along goal plane
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(GOAL_LEFT, GOAL_Y)
    ctx.lineTo(GOAL_RIGHT, GOAL_Y)
    ctx.stroke()

    // Circular left/right posts
    for (const px of [GOAL_LEFT, GOAL_RIGHT]) {
      ctx.fillStyle = '#F8FAFC'
      ctx.beginPath()
      ctx.arc(px, GOAL_Y, POST_RADIUS, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }

    ctx.restore()
  }

  private drawPreviewArc(ctx: CanvasRenderingContext2D): void {
    if (this.previewPoints.length < 2) return
    ctx.save()
    for (let i = 1; i < this.previewPoints.length; i++) {
      const pt = this.previewPoints[i]
      const alpha = 0.85 * (1 - i / this.previewPoints.length)
      ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, i % 2 === 0 ? 2.4 : 1.7, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawSlingshotGuide(ctx: CanvasRenderingContext2D): void {
    if (!this.isDragging || !this.dragPoint) return
    ctx.save()

    // Tension cord between ball and pointer
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)'
    ctx.lineWidth = 1.75
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(this.ball.x, this.ball.y)
    ctx.lineTo(this.dragPoint.x, this.dragPoint.y)
    ctx.stroke()

    // Power ring around ball
    const pull = Math.min(
      120,
      Math.hypot(this.ball.x - this.dragPoint.x, this.ball.y - this.dragPoint.y),
    )
    const powerRatio = pull / 120
    ctx.setLineDash([])
    ctx.strokeStyle = '#10B981'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(
      this.ball.x,
      this.ball.y,
      16 + powerRatio * 10,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * powerRatio,
    )
    ctx.stroke()

    ctx.restore()
  }

  private drawWall(ctx: CanvasRenderingContext2D): void {
    const centers = getWallPillCenters(this.setup.wall)
    ctx.save()
    for (const c of centers) {
      // Ground shadow under jump
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.beginPath()
      ctx.ellipse(c.x, c.y + 5, 9, 4.5, 0, 0, Math.PI * 2)
      ctx.fill()

      const drawY = c.y - this.wallJumpOffset
      // Pill token
      ctx.fillStyle = '#1E293B'
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(c.x - 10, drawY - 7, 20, 14, 7)
      ctx.fill()
      ctx.stroke()
    }
    ctx.restore()
  }

  private drawKeeper(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
    ctx.beginPath()
    ctx.ellipse(this.keeperX, this.keeperY + 5, KEEPER_HALF_WIDTH, 5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#064E3B'
    ctx.strokeStyle = '#10B981'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.roundRect(
      this.keeperX - KEEPER_HALF_WIDTH,
      this.keeperY - 8,
      KEEPER_HALF_WIDTH * 2,
      16,
      8,
    )
    ctx.fill()
    ctx.stroke()

    // Center keeper crest marker
    ctx.fillStyle = '#10B981'
    ctx.beginPath()
    ctx.arc(this.keeperX, this.keeperY, 2.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  private drawTrail(ctx: CanvasRenderingContext2D): void {
    if (this.trail.length === 0) return
    ctx.save()
    for (const pt of this.trail) {
      ctx.fillStyle = `rgba(16, 185, 129, ${pt.alpha * 0.35})`
      ctx.beginPath()
      ctx.arc(pt.x, pt.y, BALL_RADIUS * 0.55 * pt.alpha, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  private drawBall(ctx: CanvasRenderingContext2D): void {
    ctx.save()
    // Subtle broadcast pseudo-elevation arc while ball is flying
    const arcLift = this.ball.active
      ? Math.sin(Math.min(1, this.ball.elapsed / 0.9) * Math.PI) * 9
      : 0

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)'
    ctx.beginPath()
    ctx.ellipse(
      this.ball.x + arcLift * 0.25,
      this.ball.y + 4 + arcLift * 0.3,
      BALL_RADIUS * 0.92,
      BALL_RADIUS * 0.48,
      0,
      0,
      Math.PI * 2,
    )
    ctx.fill()

    // Aimable ring hint when idle
    if (!this.ball.active && !this.shotResolved) {
      ctx.strokeStyle = this.isDragging
        ? '#10B981'
        : 'rgba(16, 185, 129, 0.35)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(this.ball.x, this.ball.y, BALL_RADIUS + 5, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Ball body
    const drawY = this.ball.y - arcLift
    ctx.fillStyle = '#F8FAFC'
    ctx.beginPath()
    ctx.arc(this.ball.x, drawY, BALL_RADIUS, 0, Math.PI * 2)
    ctx.fill()

    // Minimalist tactical seam ring
    ctx.strokeStyle = '#0F172A'
    ctx.lineWidth = 1.4
    ctx.stroke()

    ctx.fillStyle = this.accentColor
    ctx.beginPath()
    ctx.arc(this.ball.x, drawY, 2.6, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    if (this.particles.length === 0) return
    ctx.save()
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife)
      ctx.fillStyle = p.color
      ctx.globalAlpha = alpha
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
    this.canvas.removeEventListener('pointerdown', this.onPointerDown)
    this.canvas.removeEventListener('pointermove', this.onPointerMove)
    this.canvas.removeEventListener('pointerup', this.onPointerUp)
    this.canvas.removeEventListener('pointercancel', this.onPointerUp)
    if (this.resizeObserver) {
      this.resizeObserver.disconnect()
      this.resizeObserver = null
    }
    window.removeEventListener('resize', this.handleResize)
  }
}
