import { FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useVoice } from '@/hooks/useVoice'
import { RESUME_URL } from '@/lib/constants'

export function ResumeButton() {
  const { playLine, scheduleHoverLine, cancelHoverLine } = useVoice()

  return (
    <Button
      nativeButton={false}
      size="sm"
      render={
        <a
          href={RESUME_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View Resume"
          title="View Resume"
          onPointerEnter={() => scheduleHoverLine('resume-hover')}
          onPointerLeave={() => cancelHoverLine('resume-hover')}
          onClick={() => playLine('resume-click')}
        />
      }
      className="size-8 shrink-0 gap-1.5 rounded-2xl p-0 text-xs font-semibold shadow-sm transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)] min-[480px]:h-8 min-[480px]:w-auto min-[480px]:px-3 sm:h-9 sm:px-3.5 sm:text-sm"
      style={{
        backgroundColor: 'var(--theme-accent)',
        color: 'var(--theme-accent-foreground)',
      }}
    >
      <FileText className="size-4" aria-hidden="true" />
      <span className="hidden min-[480px]:inline">View Resume</span>
    </Button>
  )
}
