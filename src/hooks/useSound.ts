import { useCallback, useEffect, useState } from 'react'
import {
  ensureInteractionListeners,
  markUserInteracted,
  readStoredSoundEnabled,
  writeStoredSoundEnabled,
} from '@/lib/sfx'

export function useSound() {
  const [enabled, setEnabled] = useState<boolean>(readStoredSoundEnabled)

  useEffect(() => {
    ensureInteractionListeners()
  }, [])

  useEffect(() => {
    writeStoredSoundEnabled(enabled)
  }, [enabled])

  const toggle = useCallback(() => {
    markUserInteracted()
    setEnabled((prev) => {
      const next = !prev
      writeStoredSoundEnabled(next)
      return next
    })
  }, [])

  return { enabled, toggle }
}
