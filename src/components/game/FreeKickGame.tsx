import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crosshair,
  RotateCcw,
  Share2,
  Target,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { SectionHeader } from '@/components/common/SectionHeader'
import { TopBinEngine, type ShotOutcome } from './engine'
import {
  generateDailyShots,
  generateRandomShot,
  getLocalDateKey,
  readDailyStats,
  recordDailyCompletion,
  type DailyStats,
  type ShotSetup,
} from './seededRng'
import { setTopBinMuted, unlockTopBinAudio } from './sound'

type GameMode = 'daily' | 'practice'

interface FreeKickGameProps {
  soundEnabled?: boolean
}

const NEXT_SHOT_DELAY_MS = 1_350

function formatCurlLabel(curve: number): string {
  if (Math.abs(curve) < 0.03) return '0.00'
  const side = curve < 0 ? 'L' : 'R'
  return `${curve > 0 ? '+' : ''}${curve.toFixed(2)} ${side}`
}

function getShotMarkerChar(result: ShotOutcome): string {
  if (result.kind === 'top-bin') return '★'
  if (result.kind === 'goal') return '●'
  return '✕'
}

export function FreeKickGame({ soundEnabled = true }: FreeKickGameProps) {
  const [mode, setMode] = useState<GameMode>('daily')
  const [dateKey] = useState<string>(() => getLocalDateKey())
  const dailyShots = useMemo(() => generateDailyShots(dateKey), [dateKey])

  const [shotIndex, setShotIndex] = useState(0)
  const [practiceShot, setPracticeShot] = useState<ShotSetup>(() =>
    generateRandomShot(1),
  )
  const [score, setScore] = useState(0)
  const [results, setResults] = useState<ShotOutcome[]>([])
  const [curve, setCurve] = useState(0)
  const [muteOverride, setMuteOverride] = useState<boolean | null>(null)
  const muted = muteOverride ?? !soundEnabled
  const [banner, setBanner] = useState<ShotOutcome | null>(null)
  const [roundComplete, setRoundComplete] = useState(false)
  const [dailyStats, setDailyStats] = useState<DailyStats>(() => readDailyStats())
  const [copiedToast, setCopiedToast] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<TopBinEngine | null>(null)
  const nextTimerRef = useRef<number | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const modeRef = useRef<GameMode>(mode)
  const shotIndexRef = useRef<number>(shotIndex)
  const scoreRef = useRef<number>(score)
  const dailyShotsRef = useRef<ShotSetup[]>(dailyShots)

  useEffect(() => {
    modeRef.current = mode
  }, [mode])

  useEffect(() => {
    shotIndexRef.current = shotIndex
  }, [shotIndex])

  useEffect(() => {
    scoreRef.current = score
  }, [score])

  useEffect(() => {
    dailyShotsRef.current = dailyShots
  }, [dailyShots])

  useEffect(() => {
    setTopBinMuted(muted)
  }, [muted])

  const currentSetup: ShotSetup =
    mode === 'daily'
      ? dailyShots[Math.min(shotIndex, dailyShots.length - 1)]
      : practiceShot

  const clearNextTimer = useCallback(() => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current)
      nextTimerRef.current = null
    }
  }, [])

  const resetRound = useCallback(
    (targetMode: GameMode) => {
      clearNextTimer()
      setMode(targetMode)
      modeRef.current = targetMode
      setShotIndex(0)
      shotIndexRef.current = 0
      setScore(0)
      scoreRef.current = 0
      setResults([])
      setBanner(null)
      setRoundComplete(false)
      setCopiedToast(false)

      const firstSetup =
        targetMode === 'daily'
          ? dailyShotsRef.current[0]
          : generateRandomShot(1)
      if (targetMode === 'practice') {
        setPracticeShot(firstSetup)
      }
      engineRef.current?.loadShot(firstSetup)
    },
    [clearNextTimer],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const engine = new TopBinEngine(canvas, dailyShotsRef.current[0], {
      onShotStart: () => {
        setBanner(null)
      },
      onShotResult: (outcome) => {
        setBanner(outcome)
        const nextTotalScore = scoreRef.current + outcome.points
        scoreRef.current = nextTotalScore
        setScore(nextTotalScore)
        setResults((prev) => [...prev, outcome])

        clearNextTimer()
        nextTimerRef.current = window.setTimeout(() => {
          nextTimerRef.current = null
          setBanner(null)

          if (modeRef.current === 'daily') {
            const nextIdx = shotIndexRef.current + 1
            if (nextIdx >= dailyShotsRef.current.length) {
              const updatedStats = recordDailyCompletion(nextTotalScore, dateKey)
              setDailyStats(updatedStats)
              setRoundComplete(true)
              return
            }
            shotIndexRef.current = nextIdx
            setShotIndex(nextIdx)
            engine.loadShot(dailyShotsRef.current[nextIdx])
          } else {
            const nextIdx = shotIndexRef.current + 1
            shotIndexRef.current = nextIdx
            setShotIndex(nextIdx)
            const nextPractice = generateRandomShot(nextIdx + 1)
            setPracticeShot(nextPractice)
            engine.loadShot(nextPractice)
          }
        }, NEXT_SHOT_DELAY_MS)
      },
    })

    engineRef.current = engine

    // Sync canvas theme dynamically when the user switches portfolio background theme
    const observer = new MutationObserver(() => {
      engine.syncTheme()
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'style'],
    })

    return () => {
      clearNextTimer()
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      observer.disconnect()
      engine.destroy()
      engineRef.current = null
    }
  }, [clearNextTimer, dateKey])

  const handleCurveChange = (nextVal: number) => {
    setCurve(nextVal)
    engineRef.current?.setCurve(nextVal)
  }

  const handleToggleMute = () => {
    unlockTopBinAudio()
    setMuteOverride(!muted)
  }

  const handleShareScore = async () => {
    const markers = results.map(getShotMarkerChar).join(' ')
    const summary = `TOP BIN · Daily ${dateKey}\nScore: ${score} pts | ${markers}\nStreak: ${dailyStats.streak}d`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summary)
      }
      setCopiedToast(true)
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current)
      }
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null
        setCopiedToast(false)
      }, 2_200)
    } catch {
      // Ignore clipboard failures
    }
  }

  const isEastWind = currentSetup.wind.ax >= 0

  return (
    <section
      id="top-bin"
      aria-labelledby="top-bin-heading"
      className="mx-auto w-full max-w-4xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <SectionHeader
        id="top-bin-heading"
        title="Top Bin"
        accentWord="Bin"
        icon={Crosshair}
      />

      <GlassCard className="p-4 sm:p-6">
        {/* Minimalist HUD */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5">
            <div
              role="group"
              aria-label="Game mode"
              className="inline-flex rounded-xl border p-0.5"
              style={{ borderColor: 'var(--theme-glass-border)' }}
            >
              <button
                type="button"
                aria-pressed={mode === 'daily'}
                onClick={() => resetRound('daily')}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                style={
                  mode === 'daily'
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-foreground)',
                      }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                Daily 5
              </button>
              <button
                type="button"
                aria-pressed={mode === 'practice'}
                onClick={() => resetRound('practice')}
                className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
                style={
                  mode === 'practice'
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-foreground)',
                      }
                    : { color: 'var(--theme-text-muted)' }
                }
              >
                Practice
              </button>
            </div>

            <button
              type="button"
              onClick={() => resetRound(mode)}
              aria-label="Reset round"
              title="Start new round"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
              style={{
                borderColor: 'var(--theme-glass-border)',
                color: 'var(--theme-text-primary)',
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-3 font-mono text-xs sm:gap-4 sm:text-sm"
            style={{ color: 'var(--theme-text-primary)' }}
          >
            <span>
              <span style={{ color: 'var(--theme-text-muted)' }}>SHOT </span>
              <strong>
                {mode === 'daily'
                  ? `${Math.min(shotIndex + 1, dailyShots.length)}/${dailyShots.length}`
                  : `#${shotIndex + 1}`}
              </strong>
            </span>

            <span>
              <span style={{ color: 'var(--theme-text-muted)' }}>SCORE </span>
              <strong style={{ color: 'var(--theme-accent)' }}>{score}</strong>
            </span>

            <span
              className="inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs"
              style={{ borderColor: 'var(--theme-glass-border)' }}
              title="Crosswind direction and strength"
            >
              {isEastWind ? (
                <ArrowRight
                  className="size-3.5 text-emerald-500"
                  aria-hidden="true"
                />
              ) : (
                <ArrowLeft
                  className="size-3.5 text-emerald-500"
                  aria-hidden="true"
                />
              )}
              <span>
                {currentSetup.wind.displaySpeed.toFixed(1)} m/s
              </span>
            </span>

            <button
              type="button"
              aria-pressed={muted}
              aria-label={muted ? 'Unmute game sound' : 'Mute game sound'}
              title={muted ? 'Unmute game sound' : 'Mute game sound'}
              onClick={handleToggleMute}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-xl border transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
              style={{
                borderColor: 'var(--theme-glass-border)',
                color: 'var(--theme-text-primary)',
              }}
            >
              {muted ? (
                <VolumeX className="size-4" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Canvas Pitch Container */}
        <div
          className="relative w-full overflow-hidden rounded-2xl border backdrop-blur-md"
          style={{
            borderColor: 'var(--theme-glass-border)',
            backgroundColor: 'rgba(11, 13, 16, 0.25)',
          }}
        >
          <canvas
            ref={canvasRef}
            className="block w-full touch-none select-none"
            aria-label="Top Bin Tactical Free-Kick Canvas"
          />

          {/* Live Shot Callout */}
          {banner && !roundComplete && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute inset-x-0 top-3 flex justify-center px-3"
            >
              <div
                className="rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold tracking-wide text-white shadow-lg backdrop-blur-md sm:text-sm"
                style={{
                  backgroundColor:
                    banner.points > 0
                      ? 'rgba(16, 185, 129, 0.28)'
                      : 'rgba(15, 23, 42, 0.78)',
                  borderColor:
                    banner.points > 0
                      ? 'rgba(16, 185, 129, 0.75)'
                      : 'rgba(255, 255, 255, 0.18)',
                }}
              >
                {banner.label}
              </div>
            </div>
          )}

          {/* End-of-Round Summary Overlay */}
          {roundComplete && (
            <div
              role="region"
              aria-label="Daily 5 round summary"
              className="absolute inset-0 flex items-center justify-center bg-slate-950/82 p-4 backdrop-blur-md"
            >
              <div className="w-full max-w-sm rounded-2xl border border-white/15 bg-slate-900/90 p-5 text-center text-slate-100 shadow-2xl">
                <p className="font-mono text-[11px] font-semibold tracking-widest text-emerald-400 uppercase">
                  Daily 5 Complete · {dateKey}
                </p>
                <p className="mt-1.5 font-mono text-3xl font-bold text-white">
                  {score}{' '}
                  <span className="text-sm font-medium text-slate-400">pts</span>
                </p>

                {/* Minimal Shot Outcome Pips */}
                <div
                  aria-label="Shot results"
                  className="mt-4 flex items-center justify-center gap-2"
                >
                  {results.map((r, i) => (
                    <div
                      key={i}
                      title={r.label}
                      className={`inline-flex size-9 items-center justify-center rounded-xl border font-mono text-xs font-bold ${
                        r.kind === 'top-bin'
                          ? 'border-emerald-400 bg-emerald-500/25 text-emerald-300'
                          : r.kind === 'goal'
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200'
                            : 'border-white/15 bg-white/5 text-slate-400'
                      }`}
                    >
                      {r.kind === 'top-bin' ? (
                        <Target className="size-4" aria-hidden="true" />
                      ) : r.kind === 'goal' ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : (
                        <X className="size-4" aria-hidden="true" />
                      )}
                    </div>
                  ))}
                </div>

                <p className="mt-3 font-mono text-xs text-slate-300">
                  Streak: <strong className="text-emerald-400">{dailyStats.streak}d</strong>
                  {' · '}Best Today:{' '}
                  <strong className="text-white">{dailyStats.bestDailyScore}</strong>
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleShareScore}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                  >
                    <Share2 className="size-3.5" aria-hidden="true" />
                    <span>{copiedToast ? 'Copied!' : 'Share Score'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => resetRound('practice')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <span>Play Practice</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => resetRound('daily')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    <span>Replay Daily</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sleek Curve Slider & Minimalist Instructions */}
        <div className="mt-4 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <label
              htmlFor="topbin-curve-slider"
              className="font-semibold tracking-wider uppercase"
              style={{ color: 'var(--theme-text-primary)' }}
            >
              Curve
            </label>
            <span style={{ color: 'var(--theme-accent)' }}>
              {formatCurlLabel(curve)}
            </span>
          </div>

          <input
            id="topbin-curve-slider"
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={curve}
            onChange={(e) => handleCurveChange(parseFloat(e.target.value))}
            aria-label="Shot curve spin from left curl to right curl"
            className="h-2 w-full cursor-pointer appearance-none rounded-lg"
            style={{
              backgroundColor: 'var(--theme-glass-border)',
              accentColor: 'var(--theme-accent)',
            }}
          />

          <div
            className="flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ color: 'var(--theme-text-muted)' }}
          >
            <span>Drag back from the ball to aim &amp; strike</span>
            <span className="font-mono text-[11px]">
              -1.0 Left Curl · +1.0 Right Curl
            </span>
          </div>
        </div>
      </GlassCard>
    </section>
  )
}
