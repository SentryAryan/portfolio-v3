import { Volume2, VolumeX } from 'lucide-react'
import { updateSettings, useSettings } from '../settings/store'

export function AudioToggle() {
  const { soundOn } = useSettings()
  const Icon = soundOn ? Volume2 : VolumeX

  return (
    <button
      type="button"
      aria-pressed={soundOn}
      aria-label="Sound"
      title={soundOn ? 'Sound on' : 'Sound off'}
      onClick={() => updateSettings({ soundOn: !soundOn })}
      className={`shrink-0 rounded-full border p-2 transition-colors ${
        soundOn ? 'border-saffron text-saffron' : 'border-gold/35 text-muted hover:border-saffron hover:text-saffron'
      }`}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  )
}
