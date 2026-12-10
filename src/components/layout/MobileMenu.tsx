import {
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type RefObject,
} from 'react'
import { FileText } from 'lucide-react'
import { GlassCard } from '@/components/common/GlassCard'
import { ThemeDropdown } from '@/components/layout/ThemeDropdown'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { RESUME_URL } from '@/lib/constants'
import { gsap } from '@/lib/gsap'
import { NAV_LINKS } from '@/lib/portfolioData'
import type { ThemeMode, ThemeName } from '@/lib/themes'

interface MobileMenuProps {
  open: boolean
  onClose: () => void
  onExited: () => void
  triggerRef: RefObject<HTMLButtonElement | null>
  activeSection: string
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, sectionId: string) => void
  mode: ThemeMode
  activeTheme: ThemeName
  onSelectMode: (mode: ThemeMode) => void
  bearVisible: boolean
  onToggleBear: () => void
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function MobileMenu({
  open,
  onClose,
  onExited,
  triggerRef,
  activeSection,
  onNavigate,
  mode,
  activeTheme,
  onSelectMode,
  bearVisible,
  onToggleBear,
}: MobileMenuProps) {
  const prefersReducedMotion = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const panelEl = panelRef.current
    if (!panelEl) {
      return
    }

    const focusFirst = () => {
      const firstFocusable =
        panelEl.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
      firstFocusable?.focus()
    }

    if (open) {
      if (prefersReducedMotion) {
        gsap.set(panelEl, { opacity: 1, y: 0 })
        focusFirst()
        return
      }

      const ctx = gsap.context(() => {
        gsap.fromTo(
          panelEl,
          { opacity: 0, y: -12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.25,
            ease: 'power2.out',
            clearProps: 'transform',
            onComplete: focusFirst,
          },
        )
      }, panelRef)

      return () => ctx.revert()
    }

    const finishExit = () => {
      onExited()
      triggerRef.current?.focus()
    }

    if (prefersReducedMotion) {
      finishExit()
      return
    }

    const ctx = gsap.context(() => {
      gsap.to(panelEl, {
        opacity: 0,
        y: -12,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: finishExit,
      })
    }, panelRef)

    return () => ctx.revert()
  }, [open, prefersReducedMotion, onExited, triggerRef])

  useEffect(() => {
    if (!open) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const openDropdown = document.querySelector(
          '[data-slot="dropdown-menu-content"]',
        )
        if (openDropdown) {
          return
        }
        event.preventDefault()
        onClose()
        return
      }

      if (event.key !== 'Tab' || !panelRef.current) {
        return
      }

      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null)

      if (focusables.length === 0) {
        return
      }

      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement

      if (
        event.shiftKey &&
        (active === first || !panelRef.current.contains(active))
      ) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null
      if (!target) {
        return
      }
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target) ||
        target.closest('[data-slot="dropdown-menu-content"]') ||
        target.closest('[data-slot="dropdown-menu-positioner"]')
      ) {
        return
      }
      onClose()
    }

    const mediaQuery = window.matchMedia('(min-width: 1024px)')
    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)
    mediaQuery.addEventListener('change', handleResize)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
      mediaQuery.removeEventListener('change', handleResize)
    }
  }, [open, onClose, triggerRef])

  return (
    <div
      ref={panelRef}
      id="mobile-nav-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
      className="mx-auto mt-2 max-w-6xl lg:hidden"
    >
      <GlassCard className="p-4">
        <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.sectionId
            return (
              <li key={link.sectionId}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(event) => {
                    onNavigate(event, link.sectionId)
                    onClose()
                  }}
                  className="block rounded-xl px-3 py-2 text-sm font-medium transition-colors"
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
              </li>
            )
          })}
        </ul>

        <div
          className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t pt-3"
          style={{ borderColor: 'var(--theme-glass-border)' }}
        >
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold shadow-sm transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'var(--theme-accent)',
              color: 'var(--theme-accent-foreground)',
            }}
          >
            <FileText className="size-4" aria-hidden="true" />
            <span>View Resume</span>
          </a>

          <div className="flex items-center gap-2">
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              Theme
            </span>
            <ThemeDropdown
              mode={mode}
              activeTheme={activeTheme}
              onSelectMode={onSelectMode}
              bearVisible={bearVisible}
              onToggleBear={onToggleBear}
            />
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
