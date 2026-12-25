import { useEffect } from 'react'
import { scrollState } from '../scroll/scrollState'
import { useSettings } from '../settings/store'
import { audioEngine } from './AudioEngine'

const VELOCITY_POLL_MS = 120

/** Connects the sound settings, clicks, scroll speed and tab visibility to the engine. */
export function useAudio(): void {
  const { soundOn, audio, click } = useSettings()

  // Sound starts off on every visit, so it is only ever switched on by a press,
  // which is what the browser's autoplay rule asks for.
  useEffect(() => {
    if (soundOn) void audioEngine.enable(audio, click)
    else audioEngine.disable()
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
