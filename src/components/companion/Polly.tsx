import { useCallback, useEffect, useRef, useState } from 'react'
import { Note } from '@/components/common/Note'
import { useFishGame } from '@/hooks/useFishGame'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useActiveSpeech, useVoice } from '@/hooks/useVoice'
import type { BearLineId, BearMood } from '@/lib/bearLines'
import { gsap } from '@/lib/gsap'
import { playSound, isSoundEnabled, type BearSoundName } from '@/lib/sfx'

interface PollyProps {
  soundEnabled: boolean
}

const YAWN_DELAY_MS = 8_000
const SLEEP_DELAY_MS = 15_000
const DIZZY_SUSTAIN_MS = 300
const DIZZY_DURATION_MS = 2_500
const DIZZY_COOLDOWN_MS = 8_000
const ANNOYED_COOLDOWN_MS = 3_000
const LOVE_AFTER_ANNOYED_MS = 10_000
const PROXIMITY_RADIUS_PX = 180
const BRR_RESET_MS = 1_500
const FAST_SCROLL_VELOCITY_PX_PER_MS = 1.4
const VOICE_AFTER_SFX_DELAY_MS = 300

function getInitialMoodForHour(hour: number): BearMood {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24
  if (normalized >= 5 && normalized <= 11) {
    return 'curious'
  }
  if (normalized >= 12 && normalized <= 16) {
    return 'happy'
  }
  if (normalized >= 17 && normalized <= 20) {
    return 'idle'
  }
  return 'sleepy'
}

export function Polly({ soundEnabled }: PollyProps) {
  const prefersReducedMotion = useReducedMotion()
  const activeSpeech = useActiveSpeech(soundEnabled)
  const { playLine } = useVoice()
  const {
    count: fishCount,
    total: fishTotal,
    completionNotice,
  } = useFishGame()
  const bubbleText =
    completionNotice ?? (soundEnabled && activeSpeech ? activeSpeech.text : '')

  const [mood, setMood] = useState<BearMood>(() =>
    getInitialMoodForHour(new Date().getHours()),
  )
  const [isYawning, setIsYawning] = useState(false)
  const [isPurring, setIsPurring] = useState(false)
  const [showPurrHearts, setShowPurrHearts] = useState(false)
  const [shiverCount, setShiverCount] = useState(0)
  const [wakeCount, setWakeCount] = useState(0)

  const buttonRef = useRef<HTMLButtonElement>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const bodyWrapRef = useRef<SVGGElement>(null)
  const bodyGroupRef = useRef<SVGGElement>(null)
  const headGroupRef = useRef<SVGGElement>(null)
  const leftPupilRef = useRef<SVGGElement>(null)
  const rightPupilRef = useRef<SVGGElement>(null)
  const tearRef = useRef<SVGPathElement>(null)
  const starsGroupRef = useRef<SVGGElement>(null)
  const sleepZGroupRef = useRef<SVGGElement>(null)
  const heartsGroupRef = useRef<SVGGElement>(null)
  const purrHeartsGroupRef = useRef<SVGGElement>(null)

  const moodRef = useRef<BearMood>(mood)
  const prevSpeechRef = useRef(activeSpeech)

  useEffect(() => {
    moodRef.current = mood
  }, [mood])

  const moodTimeoutRef = useRef<number | null>(null)
  const yawnTimeoutRef = useRef<number | null>(null)
  const sleepTimeoutRef = useRef<number | null>(null)
  const idleToSleepTimeoutRef = useRef<number | null>(null)
  const yawnEndTimeoutRef = useRef<number | null>(null)
  const hoverPurrTimeoutRef = useRef<number | null>(null)
  const purrHeartsTimeoutRef = useRef<number | null>(null)
  const brrResetTimeoutRef = useRef<number | null>(null)
  const delayedVoiceTimersRef = useRef<Set<number>>(new Set())

  const hasPettedRef = useRef(false)
  const clickTimestampsRef = useRef<number[]>([])
  const annoyedUntilRef = useRef(0)
  const lastAnnoyedAtRef = useRef<number | null>(null)
  const lastDizzyAtRef = useRef(0)
  const isNearRef = useRef(false)
  const isHoveringRef = useRef(false)
  const keyBufferRef = useRef('')

  const pointerRef = useRef<{ x: number; y: number } | null>(null)

  const playSfxThenVoice = useCallback(
    (sfxName: BearSoundName, lineId: BearLineId) => {
      playSound(sfxName)
      const timerId = window.setTimeout(() => {
        delayedVoiceTimersRef.current.delete(timerId)
        playLine(lineId)
      }, VOICE_AFTER_SFX_DELAY_MS)
      delayedVoiceTimersRef.current.add(timerId)
    },
    [playLine],
  )

  const clearMoodTimeout = useCallback(() => {
    if (moodTimeoutRef.current !== null) {
      window.clearTimeout(moodTimeoutRef.current)
      moodTimeoutRef.current = null
    }
  }, [])

  const setMoodWithReset = useCallback(
    (nextMood: BearMood, resetAfterMs?: number) => {
      clearMoodTimeout()
      setIsYawning(false)
      moodRef.current = nextMood
      setMood(nextMood)

      if (resetAfterMs !== undefined) {
        moodTimeoutRef.current = window.setTimeout(() => {
          moodTimeoutRef.current = null
          const fallbackMood: BearMood = isNearRef.current ? 'curious' : 'idle'
          moodRef.current = fallbackMood
          setMood(fallbackMood)
        }, resetAfterMs)
      }
    },
    [clearMoodTimeout],
  )

  // Return to idle (or transition into sleepy after idle clip) when speech ends
  useEffect(() => {
    const prevSpeech = prevSpeechRef.current
    prevSpeechRef.current = activeSpeech

    if (prevSpeech && !activeSpeech) {
      if (prevSpeech.id === 'idle') {
        moodRef.current = 'sleepy'
        setMood('sleepy')
      } else if (moodRef.current !== 'sleepy') {
        const nextMood: BearMood = isNearRef.current ? 'curious' : 'idle'
        moodRef.current = nextMood
        setMood(nextMood)
      }
    }
  }, [activeSpeech])

  // Sync speech bubble fade in/out via GSAP (instant under reduced motion)
  useEffect(() => {
    const bubbleEl = bubbleRef.current
    if (!bubbleEl) {
      return
    }
    if (prefersReducedMotion) {
      if (bubbleText) {
        bubbleEl.textContent = bubbleText
        bubbleEl.style.opacity = '1'
        bubbleEl.style.visibility = 'visible'
      } else {
        bubbleEl.textContent = ''
        bubbleEl.style.opacity = '0'
        bubbleEl.style.visibility = 'hidden'
      }
    }
  }, [prefersReducedMotion, bubbleText])

  useGsapContext(
    bubbleRef,
    () => {
      const bubbleEl = bubbleRef.current
      if (!bubbleEl) {
        return
      }
      if (bubbleText) {
        bubbleEl.textContent = bubbleText
        bubbleEl.style.visibility = 'visible'
        gsap.fromTo(
          bubbleEl,
          { opacity: 0, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.25,
            ease: 'power2.out',
            clearProps: 'transform',
          },
        )
      } else if (bubbleEl.textContent) {
        gsap.to(bubbleEl, {
          opacity: 0,
          y: 6,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            bubbleEl.textContent = ''
            bubbleEl.style.visibility = 'hidden'
          },
        })
      }
    },
    [bubbleText],
  )

  const resetIdleTimers = useCallback(() => {
    if (yawnTimeoutRef.current !== null) {
      window.clearTimeout(yawnTimeoutRef.current)
    }
    if (sleepTimeoutRef.current !== null) {
      window.clearTimeout(sleepTimeoutRef.current)
    }
    if (idleToSleepTimeoutRef.current !== null) {
      window.clearTimeout(idleToSleepTimeoutRef.current)
      idleToSleepTimeoutRef.current = null
    }

    yawnTimeoutRef.current = window.setTimeout(() => {
      if (
        moodRef.current === 'sleepy' ||
        moodRef.current === 'annoyed' ||
        moodRef.current === 'dizzy' ||
        moodRef.current === 'sad' ||
        Date.now() < annoyedUntilRef.current
      ) {
        return
      }
      setIsYawning(true)
      playSfxThenVoice('yawn', 'yawn')
      if (yawnEndTimeoutRef.current !== null) {
        window.clearTimeout(yawnEndTimeoutRef.current)
      }
      yawnEndTimeoutRef.current = window.setTimeout(() => {
        setIsYawning(false)
      }, 1_400)
    }, YAWN_DELAY_MS)

    sleepTimeoutRef.current = window.setTimeout(() => {
      if (
        moodRef.current === 'annoyed' ||
        moodRef.current === 'dizzy' ||
        moodRef.current === 'sad' ||
        Date.now() < annoyedUntilRef.current
      ) {
        return
      }
      setIsYawning(false)
      setIsPurring(false)
      clearMoodTimeout()
      if (isSoundEnabled()) {
        playLine('idle')
        idleToSleepTimeoutRef.current = window.setTimeout(() => {
          idleToSleepTimeoutRef.current = null
          if (moodRef.current === 'idle') {
            moodRef.current = 'sleepy'
            setMood('sleepy')
          }
        }, 4_200)
      } else {
        moodRef.current = 'sleepy'
        setMood('sleepy')
      }
    }, SLEEP_DELAY_MS)
  }, [clearMoodTimeout, playLine, playSfxThenVoice])

  const wakeFromSleep = useCallback(() => {
    if (moodRef.current !== 'sleepy') {
      return false
    }
    setIsYawning(false)
    playSfxThenVoice('surprise', 'wake')
    setWakeCount((prev) => prev + 1)
    setMoodWithReset('surprised', 1_200)
    return true
  }, [playSfxThenVoice, setMoodWithReset])

  // Idle setup & global activity / wake listeners
  useEffect(() => {
    resetIdleTimers()

    const handleActivity = (event?: Event) => {
      resetIdleTimers()
      if (
        event?.type === 'pointerdown' &&
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      ) {
        return
      }
      if (moodRef.current === 'sleepy') {
        wakeFromSleep()
      }
    }

    window.addEventListener('pointermove', handleActivity, { passive: true })
    window.addEventListener('scroll', handleActivity, { passive: true })
    window.addEventListener('pointerdown', handleActivity, { passive: true })

    const delayedTimers = delayedVoiceTimersRef.current

    return () => {
      window.removeEventListener('pointermove', handleActivity)
      window.removeEventListener('scroll', handleActivity)
      window.removeEventListener('pointerdown', handleActivity)

      if (moodTimeoutRef.current !== null) {
        window.clearTimeout(moodTimeoutRef.current)
      }
      if (yawnTimeoutRef.current !== null) {
        window.clearTimeout(yawnTimeoutRef.current)
      }
      if (sleepTimeoutRef.current !== null) {
        window.clearTimeout(sleepTimeoutRef.current)
      }
      if (idleToSleepTimeoutRef.current !== null) {
        window.clearTimeout(idleToSleepTimeoutRef.current)
      }
      if (yawnEndTimeoutRef.current !== null) {
        window.clearTimeout(yawnEndTimeoutRef.current)
      }
      if (hoverPurrTimeoutRef.current !== null) {
        window.clearTimeout(hoverPurrTimeoutRef.current)
      }
      if (purrHeartsTimeoutRef.current !== null) {
        window.clearTimeout(purrHeartsTimeoutRef.current)
      }
      if (brrResetTimeoutRef.current !== null) {
        window.clearTimeout(brrResetTimeoutRef.current)
      }
      for (const id of delayedTimers) {
        window.clearTimeout(id)
      }
      delayedTimers.clear()
    }
  }, [resetIdleTimers, wakeFromSleep])

  // Cursor tracking (fine pointers only, single rAF loop paused when hidden)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function' ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return
    }

    let rafId: number | null = null

    const resetPupils = () => {
      leftPupilRef.current?.setAttribute('transform', 'translate(0 0)')
      rightPupilRef.current?.setAttribute('transform', 'translate(0 0)')
    }

    const updateTracking = () => {
      rafId = null
      if (document.hidden) {
        return
      }

      const pointer = pointerRef.current
      const btn = buttonRef.current
      if (!pointer || !btn) {
        return
      }

      const rect = btn.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = pointer.x - cx
      const dy = pointer.y - cy
      const dist = Math.hypot(dx, dy)
      const angle = Math.atan2(dy, dx)

      const offset = Math.min(3, dist / 22)
      const px = Math.cos(angle) * offset
      const py = Math.sin(angle) * offset
      const transformValue = `translate(${px.toFixed(2)} ${py.toFixed(2)})`

      leftPupilRef.current?.setAttribute('transform', transformValue)
      rightPupilRef.current?.setAttribute('transform', transformValue)

      const nowNear = dist <= PROXIMITY_RADIUS_PX
      if (nowNear && !isNearRef.current) {
        isNearRef.current = true
        if (moodRef.current === 'idle') {
          playSfxThenVoice('sniff', 'curious')
          moodRef.current = 'curious'
          setMood('curious')
        }
      } else if (!nowNear && isNearRef.current) {
        isNearRef.current = false
        if (moodRef.current === 'curious') {
          moodRef.current = 'idle'
          setMood('idle')
        }
      }
    }

    const scheduleFrame = () => {
      if (document.hidden || rafId !== null) {
        return
      }
      rafId = window.requestAnimationFrame(updateTracking)
    }

    const handlePointerMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
      scheduleFrame()
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId)
          rafId = null
        }
        resetPupils()
      } else if (pointerRef.current) {
        scheduleFrame()
      }
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
      }
      resetPupils()
    }
  }, [playSfxThenVoice])

  // Scroll momentum -> dizzy state (throttled to rAF, 300ms sustained fast scroll, 8s cooldown)
  useEffect(() => {
    let scrollRafId: number | null = null
    let lastScrollY = window.scrollY
    let lastTimestamp = performance.now()
    let fastScrollStart: number | null = null
    let stopTimerId: number | null = null

    const evaluateScroll = () => {
      scrollRafId = null
      const now = performance.now()
      const currentY = window.scrollY
      const dt = Math.max(16, now - lastTimestamp)
      const velocity = Math.abs(currentY - lastScrollY) / dt

      lastScrollY = currentY
      lastTimestamp = now

      if (velocity >= FAST_SCROLL_VELOCITY_PX_PER_MS) {
        if (fastScrollStart === null) {
          fastScrollStart = now
        } else if (
          now - fastScrollStart >= DIZZY_SUSTAIN_MS &&
          Date.now() - lastDizzyAtRef.current >= DIZZY_COOLDOWN_MS &&
          Date.now() >= annoyedUntilRef.current
        ) {
          lastDizzyAtRef.current = Date.now()
          fastScrollStart = null
          playLine('dizzy')
          setMoodWithReset('dizzy', DIZZY_DURATION_MS)
        }
      } else {
        fastScrollStart = null
      }
    }

    const handleScroll = () => {
      if (stopTimerId !== null) {
        window.clearTimeout(stopTimerId)
      }
      stopTimerId = window.setTimeout(() => {
        fastScrollStart = null
      }, 150)

      if (scrollRafId === null) {
        scrollRafId = window.requestAnimationFrame(evaluateScroll)
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollRafId !== null) {
        window.cancelAnimationFrame(scrollRafId)
      }
      if (stopTimerId !== null) {
        window.clearTimeout(stopTimerId)
      }
    }
  }, [playLine, setMoodWithReset])

  // "brr" easter egg listener (ignores inputs/textareas/selects/contenteditable)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return
      }

      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('[contenteditable="true"]'))
      ) {
        return
      }

      if (event.key.length !== 1) {
        return
      }

      if (brrResetTimeoutRef.current !== null) {
        window.clearTimeout(brrResetTimeoutRef.current)
      }

      const nextBuffer = (keyBufferRef.current + event.key.toLowerCase()).slice(
        -3,
      )
      keyBufferRef.current = nextBuffer

      brrResetTimeoutRef.current = window.setTimeout(() => {
        keyBufferRef.current = ''
      }, BRR_RESET_MS)

      if (nextBuffer === 'brr') {
        keyBufferRef.current = ''
        playSfxThenVoice('brr', 'brr')
        setShiverCount((prev) => prev + 1)
        setMoodWithReset('surprised', 1_500)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [playSfxThenVoice, setMoodWithReset])

  const displayMood: BearMood = activeSpeech ? activeSpeech.mood : mood

  // Mood transition & continuous nap/dizzy/love/sad animations (all via useGsapContext)
  useGsapContext(
    buttonRef,
    () => {
      const headEl = headGroupRef.current
      if (headEl) {
        if (displayMood === 'dizzy') {
          gsap.fromTo(
            headEl,
            { rotation: -8, transformOrigin: '70px 64px' },
            {
              rotation: 8,
              transformOrigin: '70px 64px',
              duration: 0.25,
              yoyo: true,
              repeat: 9,
              ease: 'sine.inOut',
              onComplete: () => {
                gsap.set(headEl, { rotation: 0 })
              },
            },
          )
        } else {
          const targetRotation =
            displayMood === 'curious'
              ? 6
              : displayMood === 'sad'
                ? -4
                : isYawning
                  ? -4
                  : 0
          gsap.to(headEl, {
            rotation: targetRotation,
            y: isYawning ? -2 : displayMood === 'sad' ? 2 : 0,
            transformOrigin: '70px 64px',
            duration: 0.3,
            ease: 'power2.out',
          })
        }
      }

      if (displayMood === 'dizzy' && starsGroupRef.current) {
        const stars = Array.from(starsGroupRef.current.children)
        gsap.fromTo(
          starsGroupRef.current,
          { rotation: 0, transformOrigin: '70px 24px' },
          {
            rotation: 360,
            transformOrigin: '70px 24px',
            duration: 1.25,
            repeat: 1,
            ease: 'none',
          },
        )
        gsap.fromTo(
          stars,
          { scale: 0.7, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.3,
            stagger: 0.08,
            ease: 'power2.out',
          },
        )
      }

      if (displayMood === 'sleepy' && !isYawning && sleepZGroupRef.current) {
        const zLetters = Array.from(sleepZGroupRef.current.children)
        gsap.fromTo(
          zLetters,
          { y: 4, x: 0, opacity: 0, scale: 0.85 },
          {
            stagger: { each: 0.55, repeat: -1 },
            keyframes: [
              { opacity: 0, y: 4, x: 0, scale: 0.85, duration: 0.1 },
              {
                opacity: 1,
                y: -10,
                x: 4,
                scale: 1,
                duration: 0.7,
                ease: 'power1.out',
              },
              {
                opacity: 0,
                y: -26,
                x: 8,
                scale: 1.1,
                duration: 1.0,
                ease: 'power1.in',
              },
            ],
          },
        )
      }

      if (displayMood === 'in-love' && heartsGroupRef.current) {
        const hearts = Array.from(heartsGroupRef.current.children)
        gsap.fromTo(
          hearts,
          { y: 6, opacity: 0, scale: 0.75 },
          {
            stagger: { each: 0.2, repeat: 3 },
            keyframes: [
              { opacity: 0, y: 6, scale: 0.75, duration: 0.1 },
              {
                opacity: 1,
                y: -12,
                scale: 1.05,
                duration: 0.45,
                ease: 'power2.out',
              },
              {
                opacity: 0,
                y: -26,
                scale: 0.9,
                duration: 0.45,
                ease: 'power1.in',
              },
            ],
          },
        )
      }

      if (displayMood === 'sad' && tearRef.current) {
        gsap.fromTo(
          tearRef.current,
          { y: 0, opacity: 0 },
          {
            repeat: 2,
            keyframes: [
              { opacity: 1, y: 0, duration: 0.15 },
              { opacity: 1, y: 12, duration: 0.65, ease: 'power1.in' },
              { opacity: 0, y: 15, duration: 0.2 },
            ],
          },
        )
      }
    },
    [displayMood, isYawning],
  )

  // Smaller affection hearts after purr
  useGsapContext(
    buttonRef,
    () => {
      if (!showPurrHearts || !purrHeartsGroupRef.current) {
        return
      }
      const hearts = Array.from(purrHeartsGroupRef.current.children)
      gsap.fromTo(
        hearts,
        { y: 4, opacity: 0, scale: 0.6 },
        {
          stagger: 0.16,
          keyframes: [
            { opacity: 0, y: 4, scale: 0.6, duration: 0.1 },
            {
              opacity: 1,
              y: -9,
              scale: 0.9,
              duration: 0.45,
              ease: 'power2.out',
            },
            {
              opacity: 0,
              y: -18,
              scale: 0.8,
              duration: 0.45,
              ease: 'power1.in',
            },
          ],
        },
      )
    },
    [showPurrHearts],
  )

  // Purr pulse while hovering for 2s+
  useGsapContext(
    buttonRef,
    () => {
      const bodyEl = bodyGroupRef.current
      if (!bodyEl) {
        return
      }
      if (isPurring) {
        gsap.fromTo(
          bodyEl,
          { scale: 1, transformOrigin: '70px 104px' },
          {
            scale: 1.03,
            transformOrigin: '70px 104px',
            duration: 0.55,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
          },
        )
      } else {
        gsap.to(bodyEl, {
          scale: 1,
          transformOrigin: '70px 104px',
          duration: 0.25,
          ease: 'power2.out',
        })
      }
    },
    [isPurring],
  )

  // Shiver ("brr" easter egg)
  useGsapContext(
    buttonRef,
    () => {
      if (shiverCount === 0 || !bodyWrapRef.current) {
        return
      }
      gsap.fromTo(
        bodyWrapRef.current,
        { x: -4 },
        {
          x: 4,
          duration: 0.05,
          repeat: 11,
          yoyo: true,
          ease: 'power1.inOut',
          clearProps: 'x',
        },
      )
    },
    [shiverCount],
  )

  // Wake-up small surprised jump
  useGsapContext(
    buttonRef,
    () => {
      if (wakeCount === 0 || !bodyWrapRef.current) {
        return
      }
      gsap.fromTo(
        bodyWrapRef.current,
        { y: 0 },
        {
          y: -12,
          duration: 0.18,
          yoyo: true,
          repeat: 1,
          ease: 'power2.out',
          clearProps: 'y',
        },
      )
    },
    [wakeCount],
  )

  const handlePet = () => {
    resetIdleTimers()

    const now = Date.now()
    if (now < annoyedUntilRef.current) {
      return
    }

    if (moodRef.current === 'sleepy') {
      wakeFromSleep()
      return
    }

    const recentClicks = [
      ...clickTimestampsRef.current.filter((ts) => now - ts <= 3_000),
      now,
    ]
    clickTimestampsRef.current = recentClicks

    if (recentClicks.length >= 4) {
      clickTimestampsRef.current = []
      annoyedUntilRef.current = now + ANNOYED_COOLDOWN_MS
      lastAnnoyedAtRef.current = now
      setIsPurring(false)
      playSfxThenVoice('grumble', 'grumble')
      setMoodWithReset('annoyed', ANNOYED_COOLDOWN_MS)
      return
    }

    if (
      lastAnnoyedAtRef.current !== null &&
      now - lastAnnoyedAtRef.current >= LOVE_AFTER_ANNOYED_MS
    ) {
      lastAnnoyedAtRef.current = null
      playSound('happy')
      playLine('love')
      setMoodWithReset('in-love', 4_000)
      return
    }

    if (!hasPettedRef.current) {
      hasPettedRef.current = true
      playSfxThenVoice('surprise', 'first-pet')
    } else {
      playSound('happy')
    }
    setMoodWithReset('happy', 1_800)
  }

  const handlePointerEnter = () => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return
    }
    isHoveringRef.current = true
    if (hoverPurrTimeoutRef.current !== null) {
      window.clearTimeout(hoverPurrTimeoutRef.current)
    }
    hoverPurrTimeoutRef.current = window.setTimeout(() => {
      if (
        !isHoveringRef.current ||
        moodRef.current === 'annoyed' ||
        moodRef.current === 'dizzy' ||
        moodRef.current === 'sad' ||
        Date.now() < annoyedUntilRef.current
      ) {
        return
      }
      playSfxThenVoice('purr', 'purr')
      setIsPurring(true)
      setShowPurrHearts(true)
      if (purrHeartsTimeoutRef.current !== null) {
        window.clearTimeout(purrHeartsTimeoutRef.current)
      }
      purrHeartsTimeoutRef.current = window.setTimeout(() => {
        setShowPurrHearts(false)
      }, 2_200)
    }, 2_000)
  }

  const handlePointerLeave = () => {
    isHoveringRef.current = false
    if (hoverPurrTimeoutRef.current !== null) {
      window.clearTimeout(hoverPurrTimeoutRef.current)
      hoverPurrTimeoutRef.current = null
    }
    setIsPurring(false)
  }

  const showRoundEyes =
    displayMood === 'idle' ||
    displayMood === 'curious' ||
    displayMood === 'sleepy' ||
    displayMood === 'surprised' ||
    displayMood === 'annoyed' ||
    displayMood === 'in-love' ||
    displayMood === 'sad'

  const eyeRadius =
    displayMood === 'surprised' ? 7.2 : displayMood === 'curious' ? 6.4 : 5.5

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-30 flex flex-col items-start sm:right-4 sm:bottom-4 sm:left-auto sm:items-end">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute bottom-full left-0 mb-2.5 sm:right-0 sm:left-auto"
      >
        <span className="sr-only">{bubbleText}</span>
        <div
          ref={bubbleRef}
          aria-hidden="true"
          style={{
            color: 'var(--theme-text-primary)',
            fontFamily: 'var(--font-note)',
            opacity: 0,
            visibility: 'hidden',
          }}
          className="glass w-[200px] px-3.5 py-2 text-left text-sm leading-snug tracking-wide shadow-md sm:w-60 sm:text-base"
        />
      </div>

      <button
        ref={buttonRef}
        type="button"
        aria-label="Pet Polly"
        title="Pet Polly"
        data-bear-mood={displayMood}
        data-bear-yawning={isYawning}
        data-reduced-motion={prefersReducedMotion}
        onClick={handlePet}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        className="pointer-events-auto block w-[84px] cursor-pointer rounded-2xl bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] sm:w-[120px]"
      >
        <svg
          viewBox="0 0 140 140"
          width={120}
          height={120}
          aria-hidden="true"
          className="h-auto w-full overflow-visible select-none"
        >
          {/* Ground shadow ellipse (flat, no blur) */}
          <g data-bear-part="ground">
            <ellipse
              cx="70"
              cy="128"
              rx="42"
              ry="7"
              fill="rgba(15, 23, 42, 0.24)"
            />
          </g>

          <g ref={bodyWrapRef}>
            {/* Body & Belly & Paws */}
            <g ref={bodyGroupRef}>
              <g data-bear-part="body">
                <ellipse
                  cx="70"
                  cy="98"
                  rx="33"
                  ry="28"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.5"
                />
              </g>

              <g data-bear-part="belly">
                <ellipse cx="70" cy="100" rx="19" ry="18" fill="#e2e8f0" />
              </g>

              <g data-bear-part="paws">
                {/* Front paws */}
                <ellipse
                  cx="43"
                  cy="95"
                  rx="9"
                  ry="12"
                  transform="rotate(18 43 95)"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                />
                <ellipse
                  cx="97"
                  cy="95"
                  rx="9"
                  ry="12"
                  transform="rotate(-18 97 95)"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                />
                {/* Seated hind paws */}
                <ellipse
                  cx="49"
                  cy="121"
                  rx="11"
                  ry="7"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                />
                <ellipse cx="49" cy="122" rx="5.5" ry="3.2" fill="#cbd5e1" />
                <ellipse
                  cx="91"
                  cy="121"
                  rx="11"
                  ry="7"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.4"
                />
                <ellipse cx="91" cy="122" rx="5.5" ry="3.2" fill="#cbd5e1" />
              </g>
            </g>

            {/* Head group (tilts, wobbles, nods together) */}
            <g ref={headGroupRef}>
              <g data-bear-part="ears">
                <circle
                  cx="42"
                  cy="31"
                  r="10.5"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.5"
                />
                <circle cx="42" cy="31" r="5" fill="#e2e8f0" />
                <circle
                  cx="98"
                  cy="31"
                  r="10.5"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.5"
                />
                <circle cx="98" cy="31" r="5" fill="#e2e8f0" />
              </g>

              <g data-bear-part="head">
                <ellipse
                  cx="70"
                  cy="55"
                  rx="34"
                  ry="29"
                  fill="#f8fafc"
                  stroke="#1e293b"
                  strokeWidth="2.5"
                />
              </g>

              <g data-bear-part="muzzle">
                <ellipse
                  cx="70"
                  cy="63"
                  rx="15"
                  ry="11"
                  fill="#ffffff"
                  stroke="#cbd5e1"
                  strokeWidth="1.2"
                />
              </g>

              <g data-bear-part="nose">
                <ellipse cx="70" cy="58" rx="5.5" ry="3.8" fill="#1e293b" />
                <circle cx="68.5" cy="56.8" r="1.2" fill="#ffffff" />
              </g>

              <g data-bear-part="eyes">
                {showRoundEyes && (
                  <>
                    <circle
                      cx="53"
                      cy="48"
                      r={eyeRadius}
                      fill="#ffffff"
                      stroke="#1e293b"
                      strokeWidth="1.8"
                    />
                    <circle
                      cx="87"
                      cy="48"
                      r={eyeRadius}
                      fill="#ffffff"
                      stroke="#1e293b"
                      strokeWidth="1.8"
                    />
                  </>
                )}

                {displayMood === 'happy' && (
                  <>
                    <path
                      d="M 47 49 Q 53 42 59 49"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 81 49 Q 87 42 93 49"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </>
                )}

                {displayMood === 'dizzy' && (
                  <>
                    <path
                      d="M 53 48 m -4 0 a 4 4 0 1 0 8 0 a 2.5 2.5 0 1 0 -5 0 a 1.2 1.2 0 1 0 2.4 0"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 87 48 m -4 0 a 4 4 0 1 0 8 0 a 2.5 2.5 0 1 0 -5 0 a 1.2 1.2 0 1 0 2.4 0"
                      fill="none"
                      stroke="#1e293b"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>

              <g data-bear-part="pupils">
                {showRoundEyes && (
                  <>
                    <g ref={leftPupilRef}>
                      {displayMood === 'in-love' ? (
                        <path
                          d="M 53 51.2 C 53 51.2 48.2 48.2 48.2 45.8 C 48.2 44.3 49.4 43.3 50.8 43.3 C 51.8 43.3 52.6 43.9 53 44.7 C 53.4 43.9 54.2 43.3 55.2 43.3 C 56.6 43.3 57.8 44.3 57.8 45.8 C 57.8 48.2 53 51.2 53 51.2 Z"
                          fill="#f43f5e"
                        />
                      ) : (
                        <>
                          <circle
                            cx="53"
                            cy="48"
                            r={displayMood === 'surprised' ? 3.4 : 3}
                            fill="#0f172a"
                          />
                          <circle cx="51.8" cy="46.8" r="1" fill="#ffffff" />
                        </>
                      )}
                    </g>

                    <g ref={rightPupilRef}>
                      {displayMood === 'in-love' ? (
                        <path
                          d="M 87 51.2 C 87 51.2 82.2 48.2 82.2 45.8 C 82.2 44.3 83.4 43.3 84.8 43.3 C 85.8 43.3 86.6 43.9 87 44.7 C 87.4 43.9 88.2 43.3 89.2 43.3 C 90.6 43.3 91.8 44.3 91.8 45.8 C 91.8 48.2 87 51.2 87 51.2 Z"
                          fill="#f43f5e"
                        />
                      ) : (
                        <>
                          <circle
                            cx="87"
                            cy="48"
                            r={displayMood === 'surprised' ? 3.4 : 3}
                            fill="#0f172a"
                          />
                          <circle cx="85.8" cy="46.8" r="1" fill="#ffffff" />
                        </>
                      )}
                    </g>
                  </>
                )}
              </g>

              <g data-bear-part="eyelids">
                {(displayMood === 'sleepy' || isYawning) && (
                  <>
                    <path
                      d="M 46.5 48 A 6.5 6.5 0 0 1 59.5 48 Z"
                      fill="#f8fafc"
                      stroke="#1e293b"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M 80.5 48 A 6.5 6.5 0 0 1 93.5 48 Z"
                      fill="#f8fafc"
                      stroke="#1e293b"
                      strokeWidth="1.8"
                    />
                  </>
                )}

                {displayMood === 'sad' && (
                  <>
                    {/* Drooping eyelids */}
                    <path
                      d="M 46.5 47.5 Q 53 49.5 59.5 47.5 A 6.5 6.5 0 0 0 46.5 47.5 Z"
                      fill="#f8fafc"
                      stroke="#1e293b"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M 80.5 47.5 Q 87 49.5 93.5 47.5 A 6.5 6.5 0 0 0 80.5 47.5 Z"
                      fill="#f8fafc"
                      stroke="#1e293b"
                      strokeWidth="1.6"
                    />
                    {/* Sad inner-raised eyebrows */}
                    <line
                      x1="46"
                      y1="42.5"
                      x2="58"
                      y2="39"
                      stroke="#1e293b"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <line
                      x1="94"
                      y1="42.5"
                      x2="82"
                      y2="39"
                      stroke="#1e293b"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {/* Sliding blue tear drop */}
                    <path
                      ref={tearRef}
                      d="M 49.5 53 C 49.5 53 47.2 56.5 47.2 58 A 2.3 2.3 0 1 0 51.8 58 C 51.8 56.5 49.5 53 49.5 53 Z"
                      fill="#38bdf8"
                      stroke="#0284c7"
                      strokeWidth="0.8"
                    />
                  </>
                )}

                {displayMood === 'annoyed' && (
                  <>
                    <line
                      x1="46"
                      y1="40.5"
                      x2="59"
                      y2="44.5"
                      stroke="#1e293b"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                    <line
                      x1="94"
                      y1="40.5"
                      x2="81"
                      y2="44.5"
                      stroke="#1e293b"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </g>

              <g data-bear-part="mouth">
                {isYawning ? (
                  <>
                    <ellipse
                      cx="70"
                      cy="69.5"
                      rx="5.8"
                      ry="7"
                      fill="#1e293b"
                    />
                    <ellipse cx="70" cy="72.5" rx="3.4" ry="2.2" fill="#fb7185" />
                  </>
                ) : displayMood === 'happy' ? (
                  <>
                    <path
                      d="M 62 65 Q 70 76 78 65 Z"
                      fill="#1e293b"
                      stroke="#1e293b"
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                    <path d="M 66 70 Q 70 74 74 70" fill="#fb7185" />
                  </>
                ) : displayMood === 'curious' ? (
                  <ellipse cx="70" cy="68.5" rx="3.3" ry="2.8" fill="#1e293b" />
                ) : displayMood === 'sleepy' ? (
                  <circle cx="70" cy="68.5" r="2.5" fill="#1e293b" />
                ) : displayMood === 'surprised' ? (
                  <ellipse cx="70" cy="69" rx="4.4" ry="5.4" fill="#1e293b" />
                ) : displayMood === 'sad' ? (
                  <path
                    d="M 64 71 Q 70 65.5 76 71"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ) : displayMood === 'annoyed' ? (
                  <line
                    x1="64"
                    y1="68.5"
                    x2="76"
                    y2="68.5"
                    stroke="#1e293b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ) : displayMood === 'dizzy' ? (
                  <path
                    d="M 63 68.5 Q 66.5 65.5 70 68.5 T 77 68.5"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                ) : displayMood === 'in-love' ? (
                  <path
                    d="M 63 65.5 Q 70 73 77 65.5"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M 65 66.5 Q 70 71 75 66.5"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </g>
            </g>
          </g>

          {/* Orbiting stars when dizzy */}
          {displayMood === 'dizzy' && (
            <g ref={starsGroupRef} aria-hidden="true">
              <path
                d="M 46 18 L 48 22 L 52 22 L 49 25 L 50 29 L 46 26.5 L 42 29 L 43 25 L 40 22 L 44 22 Z"
                fill="#facc15"
                stroke="#1e293b"
                strokeWidth="1"
              />
              <path
                d="M 94 18 L 96 22 L 100 22 L 97 25 L 98 29 L 94 26.5 L 90 29 L 91 25 L 88 22 L 92 22 Z"
                fill="#facc15"
                stroke="#1e293b"
                strokeWidth="1"
              />
              <path
                d="M 70 8 L 71.5 11.5 L 75 11.5 L 72.5 14 L 73.5 17.5 L 70 15.5 L 66.5 17.5 L 67.5 14 L 65 11.5 L 68.5 11.5 Z"
                fill="#facc15"
                stroke="#1e293b"
                strokeWidth="1"
              />
            </g>
          )}

          {/* Staggered floating Z letters when sleepy */}
          {displayMood === 'sleepy' && !isYawning && (
            <g ref={sleepZGroupRef} aria-hidden="true">
              <text
                x="100"
                y="30"
                fontSize="11"
                fontWeight="700"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="0.6"
              >
                z
              </text>
              <text
                x="110"
                y="22"
                fontSize="13"
                fontWeight="700"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="0.6"
              >
                z
              </text>
              <text
                x="120"
                y="14"
                fontSize="15"
                fontWeight="700"
                fill="#38bdf8"
                stroke="#0f172a"
                strokeWidth="0.6"
              >
                Z
              </text>
            </g>
          )}

          {/* Floating hearts rising from the eyes during in-love */}
          {displayMood === 'in-love' && (
            <g ref={heartsGroupRef} aria-hidden="true">
              <path
                d="M 53 41 C 53 41 48 38 48 35.5 C 48 34 49.2 33 50.6 33 C 51.6 33 52.5 33.6 53 34.4 C 53.5 33.6 54.4 33 55.4 33 C 56.8 33 58 34 58 35.5 C 58 38 53 41 53 41 Z"
                fill="#f43f5e"
              />
              <path
                d="M 70 34 C 70 34 65 31 65 28.5 C 65 27 66.2 26 67.6 26 C 68.6 26 69.5 26.6 70 27.4 C 70.5 26.6 71.4 26 72.4 26 C 73.8 26 75 27 75 28.5 C 75 31 70 34 70 34 Z"
                fill="#f43f5e"
              />
              <path
                d="M 87 41 C 87 41 82 38 82 35.5 C 82 34 83.2 33 84.6 33 C 85.6 33 86.5 33.6 87 34.4 C 87.5 33.6 88.4 33 89.4 33 C 90.8 33 92 34 92 35.5 C 92 38 87 41 87 41 Z"
                fill="#f43f5e"
              />
            </g>
          )}

          {/* Smaller brief affection hearts after purr */}
          {showPurrHearts && displayMood !== 'in-love' && (
            <g ref={purrHeartsGroupRef} aria-hidden="true">
              <path
                d="M 56 26 C 56 26 52.5 23.8 52.5 22 C 52.5 20.9 53.4 20.1 54.4 20.1 C 55.1 20.1 55.7 20.5 56 21.1 C 56.3 20.5 56.9 20.1 57.6 20.1 C 58.6 20.1 59.5 20.9 59.5 22 C 59.5 23.8 56 26 56 26 Z"
                fill="#fb7185"
              />
              <path
                d="M 84 26 C 84 26 80.5 23.8 80.5 22 C 80.5 20.9 81.4 20.1 82.4 20.1 C 83.1 20.1 83.7 20.5 84 21.1 C 84.3 20.5 84.9 20.1 85.6 20.1 C 86.6 20.1 87.5 20.9 87.5 22 C 87.5 23.8 84 26 84 26 Z"
                fill="#fb7185"
              />
            </g>
          )}
        </svg>
      </button>

      <div
        data-testid="fish-counter"
        className="glass mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs leading-tight whitespace-nowrap"
        style={{ color: 'var(--theme-text-primary)' }}
      >
        <Note>
          Fish found: {fishCount} of {fishTotal}
        </Note>
      </div>
    </div>
  )
}
