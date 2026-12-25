/**
 * Battle sounds in a temple vocabulary, all synthesised: struck gada metal,
 * nagada drum, shankh (conch), ghanta (temple bell) and breaking glass. The arrival call is a
 * gentler shankh of its own, as blown to herald a deity.
 */
import { random } from '../storm/fracture'

export type Effect = 'clash' | 'strike' | 'shatter' | 'arrival'

const LEVEL = 0.55

interface Voice {
  at?: number
  level: number
  attack?: number
  decay: number
}

function envelope(context: BaseAudioContext, out: AudioNode, { at = 0, level, attack = 0.004, decay }: Voice) {
  const start = context.currentTime + at
  const gain = new GainNode(context, { gain: 0 })
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(level, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.001, start + attack + decay)
  gain.connect(out)
  return { gain, start, stop: start + attack + decay + 0.05 }
}

function tone(context: BaseAudioContext, out: AudioNode, voice: Voice, frequency: number, type: OscillatorType = 'sine', slideTo?: number): void {
  const { gain, start, stop } = envelope(context, out, voice)
  const oscillator = new OscillatorNode(context, { frequency, type })
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + voice.decay * 0.7)
  oscillator.connect(gain)
  oscillator.start(start)
  oscillator.stop(stop)
}

function noise(context: BaseAudioContext, out: AudioNode, voice: Voice, type: BiquadFilterType, frequency: number, q = 1): void {
  const { gain, start, stop } = envelope(context, out, voice)
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * (voice.decay + 0.1)), context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const source = new AudioBufferSourceNode(context, { buffer })
  source.connect(new BiquadFilterNode(context, { type, frequency, Q: q })).connect(gain)
  source.start(start)
  source.stop(stop)
}

/** Inharmonic partials, as a heavy struck vessel rings. */
function metal(context: BaseAudioContext, out: AudioNode, base: number, level: number, decay: number, at = 0): void {
  for (const [ratio, share] of [[1, 1], [1.48, 0.7], [2.09, 0.55], [2.76, 0.42], [4.07, 0.25], [5.4, 0.18]]) {
    // Two slightly detuned oscillators per partial give the slow beating of bronze.
    for (const detune of [1, 1.006]) tone(context, out, { at, level: (level * share) / 2, decay: decay / Math.sqrt(ratio) }, base * ratio * detune)
  }
}

/** Nagada: a skin drum whose pitch drops as it is struck. */
function drum(context: BaseAudioContext, out: AudioNode, level: number, at = 0): void {
  tone(context, out, { at, level, decay: 0.9 }, 130, 'sine', 42)
  noise(context, out, { at, level: level * 0.35, decay: 0.12 }, 'lowpass', 900)
}

/** Shankh: a breathy, rising horn note held for a moment. */
function conch(context: BaseAudioContext, out: AudioNode, at: number): void {
  const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 1400, Q: 3 })
  filter.connect(out)
  for (const [ratio, level] of [[1, 0.22], [1.004, 0.2], [2, 0.07]]) {
    const { gain, start, stop } = envelope(context, filter, { at, level, attack: 0.45, decay: 1.9 })
    const oscillator = new OscillatorNode(context, { frequency: 228 * ratio, type: 'sawtooth' })
    oscillator.frequency.linearRampToValueAtTime(246 * ratio, start + 0.8)
    oscillator.connect(gain)
    oscillator.start(start)
    oscillator.stop(stop)
  }
}

/**
 * One long shankh call: the note scoops up into pitch, swells, is held with the
 * breath wavering, then lifts a little as it dies away.
 */
function heraldConch(context: BaseAudioContext, out: AudioNode): void {
  const start = context.currentTime
  const end = start + 3.8
  const gain = new GainNode(context, { gain: 0 })
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.55, start + 0.5)
  gain.gain.linearRampToValueAtTime(1, start + 1.6)
  gain.gain.setValueAtTime(1, start + 2.4)
  gain.gain.exponentialRampToValueAtTime(0.001, end)
  // Opens as the breath builds, so the note brightens without turning harsh.
  const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 600, Q: 2 })
  filter.frequency.linearRampToValueAtTime(1300, start + 1.6)
  filter.frequency.linearRampToValueAtTime(800, end)
  filter.connect(gain).connect(out)

  const vibrato = new OscillatorNode(context, { frequency: 4.6 })
  const depth = new GainNode(context, { gain: 0 })
  depth.gain.setValueAtTime(0, start + 0.8)
  depth.gain.linearRampToValueAtTime(2.2, start + 2)
  vibrato.connect(depth)
  vibrato.start(start)
  vibrato.stop(end)

  const voices: [number, number, OscillatorType][] = [
    [1, 0.2, 'triangle'],
    [1.003, 0.08, 'sawtooth'],
    [2, 0.05, 'sine'],
    [3, 0.025, 'sine'],
  ]
  for (const [ratio, level, type] of voices) {
    const oscillator = new OscillatorNode(context, { frequency: 214 * ratio, type })
    oscillator.frequency.setValueAtTime(214 * ratio, start)
    oscillator.frequency.exponentialRampToValueAtTime(233 * ratio, start + 0.7)
    oscillator.frequency.setValueAtTime(233 * ratio, start + 2.6)
    oscillator.frequency.linearRampToValueAtTime(240 * ratio, end)
    depth.connect(oscillator.frequency)
    const share = new GainNode(context, { gain: level })
    oscillator.connect(share).connect(filter)
    oscillator.start(start)
    oscillator.stop(end)
  }
  // The breath through the shell.
  noise(context, out, { level: 0.03, attack: 0.5, decay: 2.6 }, 'bandpass', 700, 1.5)
}

const EFFECTS: Record<Effect, (context: BaseAudioContext, out: AudioNode) => void> = {
  // Hanuman Ji drops in.
  arrival: heraldConch,
  // Two gadas meet: crunch of metal, drum, a long bronze ring, then the conch.
  clash(context, out) {
    noise(context, out, { level: 0.8, decay: 0.28 }, 'bandpass', 2400, 0.7)
    metal(context, out, 196, 0.42, 3.2)
    metal(context, out, 523, 0.16, 1.4, 0.02)
    drum(context, out, 1)
    drum(context, out, 0.55, 0.22)
    conch(context, out, 0.18)
  },
  // The gada lands on the glass.
  strike(context, out) {
    noise(context, out, { level: 0.6, decay: 0.16 }, 'highpass', 3200)
    metal(context, out, 247, 0.34, 1.5)
    drum(context, out, 0.8)
  },
  // The pane bursts: a rain of glass under a ringing temple bell.
  shatter(context, out) {
    const next = random(91)
    noise(context, out, { level: 0.75, decay: 0.55 }, 'highpass', 2600)
    for (let i = 0; i < 42; i++) {
      tone(context, out, { at: next() ** 2 * 0.9, level: 0.05 + next() * 0.09, decay: 0.05 + next() * 0.22 }, 2200 + next() * 5200, 'triangle')
    }
    drum(context, out, 0.9)
    metal(context, out, 659, 0.24, 2.6, 0.12)
    metal(context, out, 880, 0.14, 2.2, 0.42)
  },
}

/** Plays one effect through a compressor, so its stacked voices never clip. */
export function playEffect(context: BaseAudioContext, destination: AudioNode, name: Effect): void {
  const compressor = new DynamicsCompressorNode(context, { threshold: -14, ratio: 6 })
  const level = new GainNode(context, { gain: LEVEL })
  level.connect(compressor).connect(destination)
  EFFECTS[name](context, level)
  if (context instanceof AudioContext) {
    window.setTimeout(() => {
      level.disconnect()
      compressor.disconnect()
    }, 4500)
  }
}
