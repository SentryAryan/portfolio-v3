import { useEffect, useState } from 'react'
import { booted } from '../boot'

/** Time on screen after which the marker takes the hint: they saw it and chose silence. */
const INVITE_MS = 10_000
const TICK_MS = 500

/** Whether to draw the visitor's eye to the sound button. Once gone it stays gone. */
export function useSoundInvite(soundOn: boolean): boolean {
  const [stage, setStage] = useState<'waiting' | 'showing' | 'done'>('waiting')
  if (soundOn && stage !== 'done') setStage('done')

  useEffect(() => {
    let cancelled = false
    void booted.then(() => !cancelled && setStage((now) => (now === 'waiting' ? 'showing' : now)))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (stage !== 'showing') return
    let seen = 0
    const timer = window.setInterval(() => {
      // A background tab has shown them nothing.
      if (!document.hidden) seen += TICK_MS
      if (seen >= INVITE_MS) setStage('done')
    }, TICK_MS)
    return () => window.clearInterval(timer)
  }, [stage])

  return stage === 'showing' && !soundOn
}
