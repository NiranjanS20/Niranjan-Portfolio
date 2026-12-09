import { useEffect, useRef } from 'react'
import { useGsapContext } from '@/hooks/useGsapContext'
import { gsap } from '@/lib/gsap'
import { THEME_ORDER, themes, type ThemeName } from '@/lib/themes'

interface BackgroundLayerProps {
  activeTheme: ThemeName
}

function getPreferredImageSrc(themeName: ThemeName): string {
  const theme = themes[themeName]
  if (typeof window !== 'undefined' && window.innerWidth < 768) {
    return theme.webpMobile
  }
  return theme.webp
}

export function BackgroundLayer({ activeTheme }: BackgroundLayerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)
  const initialThemeRef = useRef<ThemeName>(activeTheme)

  useEffect(() => {
    const firstTheme = initialThemeRef.current
    const activeImg = new Image()
    activeImg.src = getPreferredImageSrc(firstTheme)

    const preloadRemaining = () => {
      for (const themeName of THEME_ORDER) {
        if (themeName === firstTheme) {
          continue
        }
        const img = new Image()
        img.src = getPreferredImageSrc(themeName)
      }
    }

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(preloadRemaining, {
        timeout: 2000,
      })
      return () => window.cancelIdleCallback(idleId)
    }

    const timerId = window.setTimeout(preloadRemaining, 1000)
    return () => window.clearTimeout(timerId)
  }, [])

  useGsapContext(containerRef, () => {
    const parallaxEl = parallaxRef.current
    if (!parallaxEl) {
      return
    }

    gsap.fromTo(
      parallaxEl,
      { yPercent: 0 },
      {
        yPercent: -8,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      },
    )
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div ref={parallaxRef} className="absolute inset-x-0 top-0 h-[110%]">
        {THEME_ORDER.map((themeName) => {
          const theme = themes[themeName]
          const isActive = themeName === activeTheme
          return (
            <picture
              key={themeName}
              className={`absolute inset-0 block h-full w-full transition-opacity duration-[1500ms] ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <source
                media="(max-width: 767px)"
                srcSet={theme.webpMobile}
                type="image/webp"
              />
              <source srcSet={theme.webp} type="image/webp" />
              <img
                src={theme.image}
                alt=""
                width={theme.width}
                height={theme.height}
                className="bg-zoom h-full w-full object-cover"
              />
            </picture>
          )
        })}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />
    </div>
  )
}
