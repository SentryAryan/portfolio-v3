import { Volume2, VolumeX } from 'lucide-react'
import { updateSettings, useSettings } from '../settings/store'
import { useSoundInvite } from './useSoundInvite'

export function AudioToggle() {
  const { soundOn } = useSettings()
  const Icon = soundOn ? Volume2 : VolumeX
  const invite = useSoundInvite(soundOn)

  return (
    <span className={invite ? 'sound-toggle is-inviting' : 'sound-toggle'}>
      <button
        type="button"
        aria-pressed={soundOn}
        aria-label="Sound"
        aria-describedby={invite ? 'sound-invite' : undefined}
        title={soundOn ? 'Sound on' : 'Sound off'}
        onClick={() => updateSettings({ soundOn: !soundOn })}
        className={`shrink-0 rounded-full border p-2 transition-colors ${
          soundOn ? 'border-saffron text-saffron' : 'border-gold/35 text-muted hover:border-saffron hover:text-saffron'
        }`}
      >
        <Icon size={16} aria-hidden="true" />
      </button>
      {invite && (
        <span id="sound-invite" className="sound-invite">
          Turn on sound
        </span>
      )}
    </span>
  )
}
