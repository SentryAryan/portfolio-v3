import { useEffect, useId, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { assetExists } from '../assets-check'
import { LIGHTING } from '../config/lighting'
import { AUDIO_IDS, CLICK_IDS, LIGHT_IDS, MODEL_IDS, THEME_IDS } from '../config/options'
import { THEMES } from '../config/themes'
import { GADA_MODEL_URL } from '../data/site'
import { updateSettings, useLook, useSettings } from '../settings/store'

const MODEL_LABELS = { auto: 'Auto', procedural: 'Procedural', glb: '.glb' } as const
const AUDIO_LABELS = { temple: 'Quiet Temple Drone', tanpura: 'Warm Tanpura Pulse', clicks: 'Clicks Only' } as const
const CLICK_LABELS = { auto: 'File if present', synth: 'Synth bell' } as const

/** Shown while developing, and on the deployed site with ?studio in the address. */
const ENABLED = import.meta.env.DEV || new URLSearchParams(window.location.search).has('studio')

interface ChoiceProps<T extends string> {
  legend: string
  options: readonly T[]
  value: T
  label: (option: T) => string
  onPick: (option: T) => void
}

function Choice<T extends string>({ legend, options, value, label, onPick }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-[0.65rem] uppercase tracking-[0.25em] text-ember">{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onPick(option)}
            className="chip chip-button"
          >
            {label(option)}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Panel({ id }: { id: string }) {
  const settings = useSettings()
  const { theme, lightId } = useLook()
  const [hasModel, setHasModel] = useState<boolean | null>(null)

  useEffect(() => {
    void assetExists(GADA_MODEL_URL).then(setHasModel)
  }, [])

  return (
    <div id={id} data-lenis-prevent className="max-h-[70vh] w-72 space-y-5 overflow-y-auto rounded-2xl border border-gold/30 bg-charcoal/95 p-5">
      <Choice
        legend="Direction"
        options={THEME_IDS}
        value={settings.theme}
        label={(id) => THEMES[id].label}
        // Each direction brings its own lighting until you choose one again.
        onPick={(id) => updateSettings({ theme: id, light: null })}
      />
      <p className="-mt-3 text-xs text-muted">{theme.blurb}</p>
      <Choice
        legend="Gada lighting"
        options={LIGHT_IDS}
        value={lightId}
        label={(id) => LIGHTING[id].label}
        onPick={(light) => updateSettings({ light })}
      />
      <Choice
        legend="Gada model"
        options={MODEL_IDS}
        value={settings.model}
        label={(id) => MODEL_LABELS[id]}
        onPick={(model) => updateSettings({ model })}
      />
      {hasModel === false && <p className="-mt-3 text-xs text-muted">No gada.glb found: showing procedural.</p>}
      <Choice
        legend="Sound mood"
        options={AUDIO_IDS}
        value={settings.audio}
        label={(id) => AUDIO_LABELS[id]}
        onPick={(audio) => updateSettings({ audio, soundOn: true })}
      />
      <Choice
        legend="Click sound"
        options={CLICK_IDS}
        value={settings.click}
        label={(id) => CLICK_LABELS[id]}
        onPick={(click) => updateSettings({ click, soundOn: true })}
      />
    </div>
  )
}

export function StudioPanel() {
  const [open, setOpen] = useState(false)
  const panel = useId()
  if (!ENABLED) return null
  const Icon = open ? X : SlidersHorizontal

  return (
    <aside aria-label="Design options" className="fixed bottom-2 left-2 z-30 sm:bottom-4 sm:left-4 flex flex-col-reverse items-start gap-3">
      <button type="button" aria-expanded={open} aria-controls={open ? panel : undefined} aria-label="Studio" onClick={() => setOpen(!open)} className="btn-ghost bg-charcoal/90 max-sm:p-2.5">
        <Icon size={16} aria-hidden="true" />
        <span className="max-sm:hidden">Studio</span>
      </button>
      {open && <Panel id={panel} />}
    </aside>
  )
}
