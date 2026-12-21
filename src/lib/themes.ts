export type ThemeName = 'morning' | 'afternoon' | 'evening' | 'night'

export type ThemeMode = 'auto' | ThemeName

export interface ThemeTokens {
  textPrimary: string
  textMuted: string
  textShadow: string
  nameColor: string
  nameShadow: string
  accent: string
  accentForeground: string
  glassTint: string
  glassBorder: string
  glassBorderHover: string
  isDark: boolean
}

export interface ThemeConfig {
  label: string
  image: string
  webp: string
  webpMobile: string
  width: number
  height: number
  tokens: ThemeTokens
}

export const THEME_ORDER: ThemeName[] = ['morning', 'afternoon', 'evening', 'night']

/**
 * Maps a local 24-hour clock value (0-23) to its corresponding time-of-day theme.
 * Night wraps past midnight (21:00 - 04:59).
 */
export function getThemeForHour(hour: number): ThemeName {
  const normalizedHour = ((Math.floor(hour) % 24) + 24) % 24

  if (normalizedHour >= 5 && normalizedHour <= 11) {
    return 'morning'
  }
  if (normalizedHour >= 12 && normalizedHour <= 16) {
    return 'afternoon'
  }
  if (normalizedHour >= 17 && normalizedHour <= 20) {
    return 'evening'
  }
  return 'night'
}

export const themes: Record<ThemeName, ThemeConfig> = {
  morning: {
    label: 'Morning',
    image: '/backgrounds/morning.jpeg',
    webp: '/backgrounds/morning.webp',
    webpMobile: '/backgrounds/morning-mobile.webp',
    width: 1600,
    height: 1202,
    tokens: {
      textPrimary: '#161829',
      textMuted: '#262b45',
      textShadow:
        '0 1px 18px rgba(255, 248, 242, 0.78), 0 0 6px rgba(255, 248, 242, 0.5)',
      nameColor: '#FFFBF0',
      nameShadow:
        '0 2px 18px rgba(15, 23, 42, 0.58), 0 1px 6px rgba(15, 23, 42, 0.45)',
      accent: '#9a3412',
      accentForeground: '#ffffff',
      glassTint: 'rgba(255, 248, 242, 0.78)',
      glassBorder: 'rgba(255, 255, 255, 0.5)',
      glassBorderHover: 'rgba(255, 255, 255, 0.88)',
      isDark: false,
    },
  },
  afternoon: {
    label: 'Afternoon',
    image: '/backgrounds/afternoon.jpeg',
    webp: '/backgrounds/afternoon.webp',
    webpMobile: '/backgrounds/afternoon-mobile.webp',
    width: 1600,
    height: 1200,
    tokens: {
      textPrimary: '#0b192c',
      textMuted: '#0f2540',
      textShadow:
        '0 1px 18px rgba(255, 255, 255, 0.8), 0 0 8px rgba(255, 255, 255, 0.55)',
      nameColor: '#09152B',
      nameShadow:
        '0 1px 18px rgba(255, 255, 255, 0.85), 0 0 8px rgba(255, 255, 255, 0.6)',
      accent: '#0369a1',
      accentForeground: '#ffffff',
      glassTint: 'rgba(248, 251, 255, 0.8)',
      glassBorder: 'rgba(255, 255, 255, 0.55)',
      glassBorderHover: 'rgba(255, 255, 255, 0.92)',
      isDark: false,
    },
  },
  evening: {
    label: 'Evening',
    image: '/backgrounds/evening.jpeg',
    webp: '/backgrounds/evening.webp',
    webpMobile: '/backgrounds/evening-mobile.webp',
    width: 1600,
    height: 1202,
    tokens: {
      textPrimary: '#f8fafc',
      textMuted: '#e2d9eb',
      textShadow: '0 2px 16px rgba(10, 6, 20, 0.5)',
      nameColor: '#E0F2FE',
      nameShadow:
        '0 2px 18px rgba(10, 6, 20, 0.72), 0 1px 6px rgba(10, 6, 20, 0.5)',
      accent: '#fdba74',
      accentForeground: '#1a0d05',
      glassTint: 'rgba(22, 14, 34, 0.68)',
      glassBorder: 'rgba(255, 255, 255, 0.2)',
      glassBorderHover: 'rgba(255, 255, 255, 0.45)',
      isDark: true,
    },
  },
  night: {
    label: 'Night',
    image: '/backgrounds/night.jpeg',
    webp: '/backgrounds/night.webp',
    webpMobile: '/backgrounds/night-mobile.webp',
    width: 1600,
    height: 1197,
    tokens: {
      textPrimary: '#f8fafc',
      textMuted: '#cbd5e1',
      textShadow: '0 2px 16px rgba(4, 10, 22, 0.55)',
      nameColor: '#FDE68A',
      nameShadow:
        '0 2px 20px rgba(4, 10, 22, 0.85), 0 1px 6px rgba(4, 10, 22, 0.6)',
      accent: '#38bdf8',
      accentForeground: '#062038',
      glassTint: 'rgba(8, 17, 34, 0.62)',
      glassBorder: 'rgba(255, 255, 255, 0.18)',
      glassBorderHover: 'rgba(255, 255, 255, 0.42)',
      isDark: true,
    },
  },
}
