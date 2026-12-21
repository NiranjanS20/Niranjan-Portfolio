import { useId } from 'react'

interface BrandIconProps {
  className?: string
}

interface GitHubIconProps extends BrandIconProps {
  monochrome?: boolean
}

const OCTOCAT_PATH =
  'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12'

export function GmailIcon({ className }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5"
        fill="#FFFFFF"
        stroke="rgba(15, 23, 42, 0.12)"
        strokeWidth="0.7"
      />
      <path
        d="M4.5 16.2V9.575L7.8 12.05V17.2H5.5C4.95 17.2 4.5 16.75 4.5 16.2Z"
        fill="#4285F4"
      />
      <path
        d="M16.2 17.2V12.05L19.5 9.575V16.2C19.5 16.75 19.05 17.2 18.5 17.2H16.2Z"
        fill="#34A853"
      />
      <path
        d="M7.8 12.05V8.05L12 11.2L16.2 8.05V12.05L12 15.2L7.8 12.05Z"
        fill="#EA4335"
      />
      <path
        d="M4.5 9.575V8.5C4.5 7.26 5.88 6.56 6.86 7.345L7.8 8.05V12.05L4.5 9.575Z"
        fill="#C5221F"
      />
      <path
        d="M16.2 12.05V8.05L17.14 7.345C18.12 6.56 19.5 7.26 19.5 8.5V9.575L16.2 12.05Z"
        fill="#FBBC04"
      />
    </svg>
  )
}

export function LinkedInIcon({ className }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="1" y="1" width="22" height="22" rx="4.5" fill="#0A66C2" />
      <circle cx="7.4" cy="7.5" r="1.45" fill="#FFFFFF" />
      <rect
        x="6.15"
        y="10.2"
        width="2.5"
        height="7.8"
        rx="0.4"
        fill="#FFFFFF"
      />
      <path
        d="M10.8 10.2H13.15V11.35C13.62 10.62 14.52 9.95 15.72 9.95C17.68 9.95 18.7 11.2 18.7 13.38V18H16.2V13.9C16.2 12.75 15.78 12.05 14.8 12.05C13.78 12.05 13.3 12.78 13.3 13.9V18H10.8V10.2Z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function InstagramIcon({ className }: BrandIconProps) {
  const gradientId = useId()

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient
          id={gradientId}
          cx="30%"
          cy="107%"
          r="150%"
          fx="30%"
          fy="107%"
        >
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="10%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="68%" stopColor="#D6249F" />
          <stop offset="100%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5.5"
        fill={`url(#${gradientId})`}
      />
      <rect
        x="5.2"
        y="5.2"
        width="13.6"
        height="13.6"
        rx="3.8"
        stroke="#FFFFFF"
        strokeWidth="1.75"
      />
      <circle
        cx="12"
        cy="12"
        r="3.2"
        stroke="#FFFFFF"
        strokeWidth="1.75"
      />
      <circle cx="16" cy="8" r="1.05" fill="#FFFFFF" />
    </svg>
  )
}

export function GitHubIcon({ className, monochrome = false }: GitHubIconProps) {
  if (monochrome) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className={className}
      >
        <path d={OCTOCAT_PATH} />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5.5"
        fill="#181717"
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="0.7"
      />
      <g transform="translate(4 4) scale(0.6667)">
        <path d={OCTOCAT_PATH} fill="#FFFFFF" />
      </g>
    </svg>
  )
}
