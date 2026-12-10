import { useState } from 'react'
import { Clock, Moon, PawPrint, Sun, Sunset } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  THEME_ORDER,
  themes,
  type ThemeMode,
  type ThemeName,
} from '@/lib/themes'

interface ThemeDropdownProps {
  mode: ThemeMode
  activeTheme: ThemeName
  onSelectMode: (mode: ThemeMode) => void
  bearVisible: boolean
  onToggleBear: () => void
}

const MODE_OPTIONS: Array<{ value: ThemeMode; label: string }> = [
  { value: 'auto', label: 'Auto (device time)' },
  ...THEME_ORDER.map((themeName) => ({
    value: themeName,
    label: themes[themeName].label,
  })),
]

function ThemeTriggerIcon({
  mode,
  activeTheme,
}: {
  mode: ThemeMode
  activeTheme: ThemeName
}) {
  if (mode === 'auto') {
    return <Clock className="size-4" aria-hidden="true" />
  }
  if (activeTheme === 'evening') {
    return <Sunset className="size-4" aria-hidden="true" />
  }
  if (activeTheme === 'night') {
    return <Moon className="size-4" aria-hidden="true" />
  }
  return <Sun className="size-4" aria-hidden="true" />
}

export function ThemeDropdown({
  mode,
  activeTheme,
  onSelectMode,
  bearVisible,
  onToggleBear,
}: ThemeDropdownProps) {
  const [open, setOpen] = useState(false)

  const handleValueChange = (value: string) => {
    onSelectMode(value as ThemeMode)
    setOpen(false)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={`Select theme (current: ${
          mode === 'auto'
            ? `Auto - ${themes[activeTheme].label}`
            : themes[activeTheme].label
        })`}
        className="glass inline-flex size-8 shrink-0 cursor-pointer items-center justify-center transition-transform hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] sm:size-9"
        style={{ color: 'var(--theme-text-primary)' }}
      >
        <ThemeTriggerIcon mode={mode} activeTheme={activeTheme} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-48">
        <DropdownMenuRadioGroup value={mode} onValueChange={handleValueChange}>
          {MODE_OPTIONS.map((option) => (
            <DropdownMenuRadioItem
              key={option.value}
              value={option.value}
              closeOnClick
              onClick={() => setOpen(false)}
              className="cursor-pointer py-1.5 pl-2.5 pr-8"
            >
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => {
            onToggleBear()
            setOpen(false)
          }}
          className="cursor-pointer py-1.5 pl-2.5 pr-2.5"
        >
          <PawPrint className="size-4" aria-hidden="true" />
          <span>{bearVisible ? 'Hide bear' : 'Show bear'}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
