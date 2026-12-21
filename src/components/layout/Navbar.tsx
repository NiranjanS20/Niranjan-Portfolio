import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
} from 'react'
import { Menu, Volume2, VolumeX, X } from 'lucide-react'
import { LiveClock } from '@/components/layout/LiveClock'
import { MobileMenu } from '@/components/layout/MobileMenu'
import { ResumeButton } from '@/components/layout/ResumeButton'
import { ThemeDropdown } from '@/components/layout/ThemeDropdown'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { NAV_LINKS } from '@/lib/portfolioData'
import type { ThemeMode, ThemeName } from '@/lib/themes'

interface NavbarProps {
  mode: ThemeMode
  activeTheme: ThemeName
  setMode: (mode: ThemeMode) => void
  soundEnabled: boolean
  onToggleSound: () => void
  bearVisible: boolean
  onToggleBear: () => void
}

function handleSmoothScroll(
  event: MouseEvent<HTMLAnchorElement>,
  sectionId: string,
  prefersReducedMotion: boolean,
) {
  const target = document.getElementById(sectionId)
  if (!target) {
    return
  }
  event.preventDefault()
  target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' })
}

export function Navbar({
  mode,
  activeTheme,
  setMode,
  soundEnabled,
  onToggleSound,
  bearVisible,
  onToggleBear,
}: NavbarProps) {
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const isFocusedInsideRef = useRef(false)
  const [activeSection, setActiveSection] = useState<string>('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileMenuMounted, setMobileMenuMounted] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false)
  }, [])

  const handleMobileMenuExited = useCallback(() => {
    setMobileMenuMounted(false)
  }, [])

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => {
      const next = !prev
      if (next) {
        setMobileMenuMounted(true)
      }
      return next
    })
  }, [])

  useGsapContext(headerRef, () => {
    const headerEl = headerRef.current
    if (!headerEl) {
      return
    }

    const showNavbar = () => {
      gsap.to(headerEl, {
        y: 0,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: true,
      })
    }

    const hideNavbar = () => {
      gsap.to(headerEl, {
        y: -110,
        duration: 0.28,
        ease: 'power2.inOut',
        overwrite: true,
      })
    }

    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const hasOpenPopup = Boolean(
          headerEl.querySelector('[aria-expanded="true"]'),
        )
        if (
          self.scroll() <= 120 ||
          self.direction === -1 ||
          isFocusedInsideRef.current ||
          hasOpenPopup
        ) {
          showNavbar()
        } else if (self.direction === 1 && self.scroll() > 120) {
          hideNavbar()
        }
      },
    })
  }, [])

  // Active section highlight via ScrollTrigger onToggle, re-synced as lazy sections mount
  useEffect(() => {
    let ctx: gsap.Context | null = null

    const registerTriggers = () => {
      ctx?.revert()
      ctx = gsap.context(() => {
        const heroEl = document.querySelector<HTMLElement>(
          'section[aria-label="Introduction"]',
        )
        if (heroEl) {
          ScrollTrigger.create({
            trigger: heroEl,
            start: 'top 45%',
            end: 'bottom 45%',
            onToggle: (self) => {
              if (self.isActive) {
                setActiveSection('')
              }
            },
          })
        }

        NAV_LINKS.forEach((link, index) => {
          const sectionEl = document.getElementById(link.sectionId)
          if (!sectionEl) {
            return
          }
          const isLast = index === NAV_LINKS.length - 1
          ScrollTrigger.create({
            trigger: sectionEl,
            start: 'top 45%',
            end: isLast ? 'bottom bottom' : 'bottom 45%',
            onToggle: (self) => {
              if (self.isActive) {
                setActiveSection(link.sectionId)
              }
            },
          })
        })
      })

      ScrollTrigger.refresh()
    }

    registerTriggers()

    const mainEl = document.querySelector('main')
    let observer: MutationObserver | null = null
    if (mainEl) {
      observer = new MutationObserver(() => {
        registerTriggers()
      })
      observer.observe(mainEl, { childList: true })
    }

    return () => {
      observer?.disconnect()
      ctx?.revert()
    }
  }, [])

  const handleFocusCapture = () => {
    isFocusedInsideRef.current = true
    if (prefersReducedMotion || !headerRef.current) {
      return
    }
    gsap.to(headerRef.current, {
      y: 0,
      duration: 0.2,
      ease: 'power2.out',
      overwrite: true,
    })
  }

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    const nextFocused = event.relatedTarget as Node | null
    if (!headerRef.current?.contains(nextFocused)) {
      isFocusedInsideRef.current = false
    }
  }

  return (
    <header
      ref={headerRef}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className="fixed inset-x-0 top-0 z-40 px-2 pt-2 sm:px-6 sm:pt-4"
    >
      <nav
        aria-label="Primary navigation"
        className="glass mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-2 sm:px-5 sm:py-2.5"
      >
        <a
          href="#top"
          onClick={(event) =>
            handleSmoothScroll(event, 'top', prefersReducedMotion)
          }
          className="hidden shrink-0 text-base font-bold tracking-tight transition-opacity hover:opacity-80 min-[400px]:inline-block sm:text-lg"
          style={{
            color: 'var(--theme-text-primary)',
            fontFamily: 'var(--font-name)',
          }}
        >
          Niranjan
        </a>

        <div className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.sectionId
            return (
              <a
                key={link.sectionId}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) =>
                  handleSmoothScroll(
                    event,
                    link.sectionId,
                    prefersReducedMotion,
                  )
                }
                className="whitespace-nowrap rounded-xl px-1.5 py-1 text-xs font-medium transition-colors duration-200 hover:opacity-80 xl:px-2.5 xl:py-1.5 xl:text-sm"
                style={
                  isActive
                    ? {
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-foreground)',
                      }
                    : { color: 'var(--theme-text-primary)' }
                }
              >
                {link.label}
              </a>
            )
          })}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5 lg:ml-0">
          <LiveClock />
          <button
            type="button"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            title={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
            onClick={onToggleSound}
            className="glass inline-flex size-8 shrink-0 cursor-pointer items-center justify-center transition-transform hover:scale-[1.03] sm:size-9"
            style={{ color: 'var(--theme-text-primary)' }}
          >
            {soundEnabled ? (
              <Volume2 className="size-4" aria-hidden="true" />
            ) : (
              <VolumeX className="size-4" aria-hidden="true" />
            )}
          </button>
          <ThemeDropdown
            mode={mode}
            activeTheme={activeTheme}
            onSelectMode={setMode}
            bearVisible={bearVisible}
            onToggleBear={onToggleBear}
          />
          <ResumeButton />
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={toggleMobileMenu}
            className="glass inline-flex size-8 shrink-0 cursor-pointer items-center justify-center transition-transform hover:scale-[1.03] sm:size-9 lg:hidden"
            style={{ color: 'var(--theme-text-primary)' }}
          >
            {mobileMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {mobileMenuMounted && (
        <MobileMenu
          open={mobileMenuOpen}
          onClose={closeMobileMenu}
          onExited={handleMobileMenuExited}
          triggerRef={menuButtonRef}
          activeSection={activeSection}
          onNavigate={(event, sectionId) =>
            handleSmoothScroll(event, sectionId, prefersReducedMotion)
          }
          mode={mode}
          activeTheme={activeTheme}
          onSelectMode={setMode}
          bearVisible={bearVisible}
          onToggleBear={onToggleBear}
        />
      )}
    </header>
  )
}
