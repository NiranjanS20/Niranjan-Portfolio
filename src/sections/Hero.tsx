import { useRef, useState, type MouseEvent } from 'react'
import {
  BriefcaseBusiness,
  Camera,
  Code2,
  FileText,
  Globe,
  Mail,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useGsapContext } from '@/hooks/useGsapContext'
import { useTypewriter } from '@/hooks/useTypewriter'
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
    icon: Code2,
    external: true,
  },
  {
    label: 'LinkedIn profile',
    href: 'https://www.linkedin.com/in/niranjan-shanbhag-231676317/',
    icon: BriefcaseBusiness,
    external: true,
  },
  {
    label: 'Send email',
    href: 'mailto:nshanbhag345@gmail.com',
    icon: Mail,
    external: false,
  },
  {
    label: 'Instagram profile',
    href: 'https://www.instagram.com/nirxnjxn_03/',
    icon: Camera,
    external: true,
  },
  {
    label: 'Portfolio website',
    href: 'https://student-portfolio-steel.vercel.app/',
    icon: Globe,
    external: true,
  },
] as const

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const [typewriterReady, setTypewriterReady] = useState(false)

  useGsapContext(sectionRef, () => {
    const tl = gsap.timeline({
      onComplete: () => setTypewriterReady(true),
    })

    tl.from('[data-hero-pill]', {
      y: -12,
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      clearProps: 'transform',
    })
      .from(
        '[data-hero-name]',
        {
          x: -40,
          opacity: 0,
          duration: 0.9,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.2',
      )
      .from(
        '[data-hero-intro]',
        {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.45',
      )
      .from(
        '[data-hero-action]',
        {
          y: 18,
          opacity: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform',
        },
        '-=0.35',
      )
  }, [])

  const typedText = useTypewriter(HERO_TITLES, 65, 35, typewriterReady)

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
      className="flex min-h-screen min-h-dvh scroll-mt-24 flex-col items-center justify-center overflow-x-clip px-4 pt-24 pb-12 text-center sm:px-6"
    >
      <div
        className="mx-auto flex max-w-3xl flex-col items-center"
        style={{ textShadow: 'var(--theme-text-shadow)' }}
      >
        <span
          data-hero-pill
          className="glass mb-5 inline-flex items-center px-4 py-1.5 text-xs font-medium tracking-wide sm:text-sm"
          style={{
            color: 'var(--theme-text-primary)',
            textShadow: 'none',
          }}
        >
          Hello, I&apos;m
        </span>

        <h1
          data-hero-name
          className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
          style={{ color: 'var(--theme-text-primary)' }}
        >
          Niranjan Shanbhag
        </h1>

        <p
          aria-label={HERO_TITLES[0]}
          className="mt-4 flex min-h-[1.75em] items-center justify-center text-lg font-semibold tracking-tight sm:text-2xl"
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
          className="mt-5 max-w-2xl text-sm leading-relaxed font-medium sm:text-base md:text-lg"
          style={{ color: 'var(--theme-text-muted)' }}
        >
          Computer Engineering student at Fr. Conceicao Rodrigues College of
          Engineering, Mumbai. I build full stack apps, ML systems, and
          real-time platforms, and I lead technical work for TEDxCRCE.
        </p>

        <div
          className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4"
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
          className="mt-7 flex flex-wrap items-center justify-center gap-2.5"
          style={{ textShadow: 'none' }}
        >
          {SOCIAL_LINKS.map(({ label, href, icon: Icon, external }) => (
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
              <Icon className="size-4" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
