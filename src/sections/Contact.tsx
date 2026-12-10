import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  BriefcaseBusiness,
  Camera,
  Code2,
  Loader2,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react'
import { Display } from '@/components/common/Display'
import { Doodle } from '@/components/common/Doodles'
import { GlassCard } from '@/components/common/GlassCard'
import { HiddenFish } from '@/components/common/HiddenFish'
import { Reveal } from '@/components/common/Reveal'
import { SectionHeader } from '@/components/common/SectionHeader'
import { Button } from '@/components/ui/button'
import { useVoice } from '@/hooks/useVoice'
import { CONTACT_DATA, type ContactLinkItem } from '@/lib/portfolioData'

type FieldName = 'name' | 'email' | 'message'
type FormErrors = Partial<Record<FieldName, string>>
type SubmitStatus = 'idle' | 'sending' | 'success' | 'error' | 'network-error'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const REQUEST_TIMEOUT_MS = 15_000

const LINK_ICONS: Record<ContactLinkItem['id'], typeof Mail> = {
  email: Mail,
  linkedin: BriefcaseBusiness,
  github: Code2,
  instagram: Camera,
}

function validateField(field: FieldName, value: string): string | undefined {
  const trimmed = value.trim()
  if (field === 'name') {
    if (trimmed.length < 2) {
      return 'Name must be at least 2 characters.'
    }
    if (trimmed.length > 80) {
      return 'Name must be 80 characters or fewer.'
    }
    return undefined
  }

  if (field === 'email') {
    if (!trimmed) {
      return 'Email is required.'
    }
    if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
      return 'Please enter a valid email address.'
    }
    return undefined
  }

  if (trimmed.length < 10) {
    return 'Message must be at least 10 characters.'
  }
  if (trimmed.length > 2000) {
    return 'Message must be 2000 characters or fewer.'
  }
  return undefined
}

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [status, setStatus] = useState<SubmitStatus>('idle')

  const sectionRef = useRef<HTMLElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const { playLine, scheduleHoverLine, cancelHoverLine } = useVoice()

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.4)) {
          observer.disconnect()
          playLine('contact-enter')
        }
      },
      { threshold: 0.4 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [playLine])

  const handleBlur = (field: FieldName, value: string) => {
    const error = validateField(field, value)
    setErrors((prev) => {
      if (prev[field] === error) {
        return prev
      }
      const next = { ...prev }
      if (error) {
        next[field] = error
      } else {
        delete next[field]
      }
      return next
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors: FormErrors = {}
    const nameError = validateField('name', name)
    const emailError = validateField('email', email)
    const messageError = validateField('message', message)

    if (nameError) nextErrors.name = nameError
    if (emailError) nextErrors.email = emailError
    if (messageError) nextErrors.message = messageError

    setErrors(nextErrors)

    if (nameError) {
      nameRef.current?.focus()
      return
    }
    if (emailError) {
      emailRef.current?.focus()
      return
    }
    if (messageError) {
      messageRef.current?.focus()
      return
    }

    setStatus('sending')

    const controller = new AbortController()
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS,
    )

    try {
      const rawApiUrl = import.meta.env.VITE_API_URL
      const apiBase = (
        rawApiUrl !== undefined
          ? rawApiUrl
          : import.meta.env.DEV
            ? 'http://localhost:4000'
            : ''
      ).replace(/\/$/, '')

      const response = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          website,
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        if (response.status === 400) {
          const payload = (await response.json().catch(() => null)) as {
            errors?: FormErrors
          } | null
          if (payload?.errors) {
            setErrors(payload.errors)
            setStatus('idle')
            if (payload.errors.name) nameRef.current?.focus()
            else if (payload.errors.email) emailRef.current?.focus()
            else if (payload.errors.message) messageRef.current?.focus()
            return
          }
        }
        setStatus('error')
        playLine('contact-error')
        return
      }

      setName('')
      setEmail('')
      setMessage('')
      setWebsite('')
      setErrors({})
      setStatus('success')
      playLine('contact-sent')
    } catch {
      setStatus('network-error')
      playLine('contact-error')
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  const inputBaseClass =
    'w-full rounded-xl border bg-white/60 px-3.5 py-2.5 text-base transition-colors placeholder:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] dark:bg-slate-950/45'

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative mx-auto w-full max-w-5xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24"
    >
      <Doodle
        variant="star"
        size={40}
        className="absolute top-14 right-14 rotate-12"
      />
      <HiddenFish
        fishId="contact"
        className="absolute top-16 right-4 sm:top-20 sm:right-6"
      />
      <SectionHeader
        id="contact-heading"
        title={CONTACT_DATA.heading}
        icon={MessageSquare}
      />

      <Reveal
        stagger
        className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-stretch"
      >
        <GlassCard
          as="article"
          className="flex flex-col justify-between p-6 sm:p-8"
        >
          <div>
            <Display
              as="h3"
              className="text-base font-semibold sm:text-lg"
              style={{ color: 'var(--theme-text-primary)' }}
            >
              {CONTACT_DATA.inviteHeading}
            </Display>
            <p
              className="mt-3 text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--theme-text-muted)' }}
            >
              {CONTACT_DATA.inviteBody}
            </p>
          </div>

          <ul className="mt-8 space-y-3">
            {CONTACT_DATA.directLinks.map((link) => {
              const Icon = LINK_ICONS[link.id]
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-[var(--theme-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] sm:text-base"
                    style={{
                      borderColor: 'var(--theme-glass-border)',
                      color: 'var(--theme-text-primary)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ color: 'var(--theme-accent)' }}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 truncate">{link.display}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </GlassCard>

        <GlassCard as="article" className="p-6 sm:p-8">
          <form
            onSubmit={handleSubmit}
            onPointerEnter={() => scheduleHoverLine('contact-hover')}
            onPointerLeave={() => cancelHoverLine('contact-hover')}
            noValidate
            className="space-y-5"
          >
            <div
              aria-hidden="true"
              className="size-px overflow-hidden"
              style={{ position: 'absolute', left: '-10000px' }}
            >
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                value={website}
                onChange={(event) => setWebsite(event.target.value)}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {CONTACT_DATA.form.nameLabel}
              </label>
              <input
                ref={nameRef}
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(event) => {
                  const next = event.target.value
                  setName(next)
                  if (errors.name) handleBlur('name', next)
                }}
                onBlur={() => handleBlur('name', name)}
                placeholder={CONTACT_DATA.form.namePlaceholder}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                className={inputBaseClass}
                style={{
                  color: 'var(--theme-text-primary)',
                  borderColor: errors.name
                    ? '#dc2626'
                    : 'var(--theme-glass-border-hover)',
                }}
              />
              {errors.name && (
                <p
                  id="contact-name-error"
                  className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-sm font-semibold"
                style={{ color: 'var(--theme-text-primary)' }}
              >
                {CONTACT_DATA.form.emailLabel}
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(event) => {
                  const next = event.target.value
                  setEmail(next)
                  if (errors.email) handleBlur('email', next)
                }}
                onBlur={() => handleBlur('email', email)}
                placeholder={CONTACT_DATA.form.emailPlaceholder}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'contact-email-error' : undefined
                }
                className={inputBaseClass}
                style={{
                  color: 'var(--theme-text-primary)',
                  borderColor: errors.email
                    ? '#dc2626'
                    : 'var(--theme-glass-border-hover)',
                }}
              />
              {errors.email && (
                <p
                  id="contact-email-error"
                  className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="contact-message"
                  className="block text-sm font-semibold"
                  style={{ color: 'var(--theme-text-primary)' }}
                >
                  {CONTACT_DATA.form.messageLabel}
                </label>
                <span
                  id="contact-message-counter"
                  className="text-xs font-medium tabular-nums"
                  style={{ color: 'var(--theme-text-muted)' }}
                >
                  {message.length} / 2000
                </span>
              </div>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={4}
                required
                value={message}
                onChange={(event) => {
                  const next = event.target.value
                  setMessage(next)
                  if (errors.message) handleBlur('message', next)
                }}
                onBlur={() => handleBlur('message', message)}
                placeholder={CONTACT_DATA.form.messagePlaceholder}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message
                    ? 'contact-message-counter contact-message-error'
                    : 'contact-message-counter'
                }
                className={inputBaseClass}
                style={{
                  color: 'var(--theme-text-primary)',
                  borderColor: errors.message
                    ? '#dc2626'
                    : 'var(--theme-glass-border-hover)',
                }}
              />
              {errors.message && (
                <p
                  id="contact-message-error"
                  className="mt-1.5 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {errors.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={status === 'sending'}
              size="lg"
              className="h-11 w-full gap-2 rounded-2xl text-sm font-semibold shadow-md transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] disabled:opacity-70 sm:text-base"
              style={{
                backgroundColor: 'var(--theme-accent)',
                color: 'var(--theme-accent-foreground)',
              }}
            >
              {status === 'sending' ? (
                <>
                  <Loader2
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>{CONTACT_DATA.form.sendingLabel}</span>
                </>
              ) : (
                <>
                  <Send className="size-4" aria-hidden="true" />
                  <span>{CONTACT_DATA.form.submitLabel}</span>
                </>
              )}
            </Button>

            <div
              role="status"
              aria-live="polite"
              className="min-h-[1.25rem] text-sm font-medium"
            >
              {status === 'success' && (
                <p className="text-emerald-700 dark:text-emerald-300">
                  {CONTACT_DATA.form.successMessage}
                </p>
              )}
              {status === 'error' && (
                <p className="text-red-700 dark:text-red-300">
                  {CONTACT_DATA.form.errorMessage}
                </p>
              )}
              {status === 'network-error' && (
                <p className="text-red-700 dark:text-red-300">
                  {CONTACT_DATA.form.networkErrorMessage}
                </p>
              )}
            </div>
          </form>
        </GlassCard>
      </Reveal>
    </section>
  )
}
