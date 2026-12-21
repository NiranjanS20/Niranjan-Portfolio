import { useRef, useState, type MouseEvent } from 'react'
import { FileText, Globe } from 'lucide-react'
import {
  GitHubIcon,
  GmailIcon,
  InstagramIcon,
  LinkedInIcon,
} from '@/components/common/BrandIcons'
import { Accent } from '@/components/common/Accent'
import { Display } from '@/components/common/Display'
import { Doodle } from '@/components/common/Doodles'
import { Scribble } from '@/components/common/Scribble'
import { Button } from '@/components/ui/button'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useTypewriter } from '@/hooks/useTypewriter'
import { useVoice } from '@/hooks/useVoice'
import { RESUME_URL } from '@/lib/constants'
import { gsap } from '@/lib/gsap'

const HERO_TITLES = [
  'Computer Engineering Student',
  'Full Stack Developer',
  'Machine Learning Enthusiast',
  'Technical Head, TEDxCRCE',
  'Building Ideas Into Reality',
] as const

const SOCIAL_LINKS = [
  {
    label: 'GitHub profile',
    href: 'https://github.com/NiranjanS20',
    icon: GitHubIcon,
    external: true,
    isBrand: true,
  },
  {
    label: 'LinkedIn profile',
    href: 'https://www.linkedin.com/in/niranjan-shanbhag-231676317/',
    icon: LinkedInIcon,
    external: true,
    isBrand: true,
  },
  {
    label: 'Send email',
    href: 'mailto:nshanbhag345@gmail.com',
    icon: GmailIcon,
    external: false,
    isBrand: true,
  },
  {
    label: 'Instagram profile',
    href: 'https://www.instagram.com/nirxnjxn_03/',
    icon: InstagramIcon,
    external: true,
    isBrand: true,
  },
  {
    label: 'Portfolio website',
    href: 'https://student-portfolio-steel.vercel.app/',
    icon: Globe,
    external: true,
    isBrand: false,
  },
] as const

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const [typewriterReady, setTypewriterReady] = useState(false)
  const { playLine, scheduleHoverLine, cancelHoverLine } = useVoice()

  useGsapContext(sectionRef, () => {
    const tl = gsap.timeline({
      onComplete: () => setTypewriterReady(true),
    })

    tl.from('[data-hero-pill]', {
      y: -10,
      opacity: 0,
      duration: 0.28,
      ease: 'power2.out',
      clearProps: 'transform',
    })
      .from(
        '[data-hero-name]',
        {
          x: -28,
          opacity: 0,
          duration: 0.48,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.14',
      )
      .from(
        '[data-hero-intro]',
        {
          y: 16,
          opacity: 0,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.28',
      )
      .from(
        '[data-hero-action]',
        {
          y: 12,
          opacity: 0,
          duration: 0.32,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.24',
      )
  }, [])

  const typedText = useTypewriter(HERO_TITLES, 48, 24, typewriterReady)

  const handleContactClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const contactSection = document.getElementById('contact')
    if (!contactSection) {
      return
    }
    event.preventDefault()
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    contactSection.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <section
      id="top"
      ref={sectionRef}
      aria-label="Introduction"
      className="relative flex min-h-screen min-h-dvh scroll-mt-24 flex-col items-center justify-start overflow-x-clip px-4 pt-20 pb-36 text-center sm:justify-center sm:px-6 sm:pt-24 sm:pb-14"
    >
      <div
        aria-hidden="true"
        className="hero-aurora pointer-events-none absolute inset-x-0 top-1/2 -z-0 h-[420px] -translate-y-1/2 blur-3xl"
      />
      <Doodle
        variant="paw"
        showOnMobile
        size={40}
        className="absolute top-24 right-5 rotate-12 sm:top-28 sm:right-16"
      />
      <div
        className="relative z-10 mx-auto flex max-w-3xl flex-col items-center"
        style={{ textShadow: 'var(--theme-text-shadow)' }}
      >
        <span
          data-hero-pill
          className="glass mb-3 inline-flex items-center px-4 py-1.5 text-xs font-medium tracking-wide sm:mb-5 sm:text-sm"
          style={{
            color: 'var(--theme-text-primary)',
            textShadow: 'none',
          }}
        >
          Hello, I&apos;m
        </span>

        <Display
          as="h1"
          shadow
          className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          style={{
            color: 'var(--theme-name-color)',
            textShadow: 'var(--theme-name-shadow)',
            fontFamily: 'var(--font-name)',
          }}
        >
          <span data-hero-name className="inline-block">
            <Scribble strokeColor="var(--theme-name-color)">
              <Accent style={{ color: 'inherit' }}>Niranjan</Accent>
            </Scribble>{' '}
            Shanbhag
          </span>
        </Display>

        <p
          aria-label={HERO_TITLES[0]}
          className="mt-2.5 flex min-h-[1.75em] items-center justify-center text-lg font-semibold tracking-tight sm:mt-4 sm:text-2xl"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          <span aria-hidden="true">{typedText}</span>
          <span
            aria-hidden="true"
            className="typewriter-cursor ml-0.5 inline-block h-[1.1em] w-[2px] align-middle"
            style={{ backgroundColor: 'var(--theme-accent)' }}
          />
        </p>

        <p
          data-hero-intro
          className="mt-3 max-w-2xl text-sm leading-relaxed font-medium sm:mt-5 sm:text-base md:text-lg"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          Computer Engineering student at Fr. Conceicao Rodrigues College of
          Engineering, Mumbai. I build full stack apps, ML systems, and
          real-time platforms, and I lead technical work for TEDxCRCE.
        </p>

        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-4"
          style={{ textShadow: 'none' }}
        >
          <div data-hero-action>
            <Button
              nativeButton={false}
              size="lg"
              render={
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerEnter={() => scheduleHoverLine('resume-hover')}
                  onPointerLeave={() => cancelHoverLine('resume-hover')}
                  onClick={() => playLine('resume-click')}
                />
              }
              className="h-12 gap-2.5 rounded-2xl px-7 text-base font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] motion-reduce:hover:translate-y-0"
              style={{
                backgroundColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-foreground)',
              }}
            >
              <FileText className="size-5" aria-hidden="true" />
              <span>View Resume</span>
            </Button>
          </div>

          <div data-hero-action>
            <Button
              nativeButton={false}
              variant="outline"
              size="lg"
              render={<a href="#contact" onClick={handleContactClick} />}
              className="glass h-12 rounded-2xl px-6 text-base font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--theme-glass-border-hover)] focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] motion-reduce:hover:translate-y-0"
              style={{
                color: 'var(--theme-text-primary)',
                backgroundColor: 'var(--theme-glass-tint)',
                borderColor: 'var(--theme-glass-border)',
              }}
            >
              Get in Touch
            </Button>
          </div>
        </div>

        <nav
          aria-label="Social links"
          className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:mt-7"
          style={{ textShadow: 'none' }}
        >
          {SOCIAL_LINKS.map(({ label, href, icon: Icon, external, isBrand }) => (
            <a
              key={label}
              data-hero-action
              href={href}
              aria-label={label}
              title={label}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              className="glass inline-flex size-10 items-center justify-center transition-[transform,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--theme-glass-border-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] motion-reduce:hover:translate-y-0"
              style={{ color: 'var(--theme-text-primary)' }}
            >
              <Icon className={isBrand ? 'size-5' : 'size-4'} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
