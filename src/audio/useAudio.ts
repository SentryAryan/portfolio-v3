import { useEffect } from 'react'
import { scrollState } from '../scroll/scrollState'
import { useSettings } from '../settings/store'
import { audioEngine } from './AudioEngine'

const VELOCITY_POLL_MS = 120

/** Connects the sound settings, clicks, scroll speed and tab visibility to the engine. */
export function useAudio(): void {
  const { soundOn, audio, click } = useSettings()

  useEffect(() => {
    if (!soundOn) {
      audioEngine.disable()
      return
    }
    const start = () => void audioEngine.enable(audio, click)
    // A returning visitor who left sound on hears nothing until they interact.
    if (navigator.userActivation?.hasBeenActive) {
      start()
      return
    }
    // Events that count as activation on touch screens too (pointerdown does not).
    const gestures = ['pointerup', 'click', 'keydown'] as const
    const detach = () => gestures.forEach((name) => window.removeEventListener(name, onGesture))
    const onGesture = () => {
      detach()
      start()
    }
    gestures.forEach((name) => window.addEventListener(name, onGesture))
    return detach
  }, [soundOn, audio, click])

  useEffect(() => {
    if (!soundOn) return
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element && event.target.closest('button, a, [data-sfx]')
      if (target) audioEngine.click(target)
    }
    const onVisibility = () => audioEngine.setHidden(document.hidden)
    const poll = window.setInterval(() => audioEngine.setVelocity(scrollState.velocity()), VELOCITY_POLL_MS)
    document.addEventListener('click', onClick)
    document.addEventListener('visibilitychange', onVisibility)
    onVisibility()
    return () => {
      window.clearInterval(poll)
      document.removeEventListener('click', onClick)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [soundOn])
}
