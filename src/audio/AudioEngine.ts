import type { AudioId, ClickId } from '../config/options'
import { createCooldown, isAudioType, shippedFiles, velocityToMix } from './math'
import { playEffect, type Effect } from './effects'

const LOOP_FILES = ['/audio/drone-loop.ogg', '/audio/drone-loop.mp3']
const CLICK_FILE = '/audio/click.mp3'

const MASTER_LEVEL = 0.8
const MUSIC_LEVEL = 0.16
const CLICK_LEVEL = 0.22
const FADE_SECONDS = 0.9
/** Tonic of the synthesised drone: C sharp below middle C, a common tanpura Sa. */
const SA = 138.59

async function loadBuffer(context: AudioContext, url: string): Promise<AudioBuffer | null> {
  try {
    const response = await fetch(url)
    if (!response.ok || !isAudioType(response.headers.get('content-type') ?? '')) return null
    return await context.decodeAudioData(await response.arrayBuffer())
  } catch (error) {
    console.warn(`Audio file ${url} could not be loaded, using the synthesiser`, error)
    return null
  }
}

/** Stops whatever a music source started. */
type Stop = () => void

/** Soft sustained chord: Sa, Pa and the upper Sa, slowly beating against each other. */
function templeDrone(context: AudioContext, out: AudioNode): Stop {
  const voices: [number, number, OscillatorType][] = [
    [SA / 2, 0.5, 'sine'],
    [SA, 0.34, 'triangle'],
    [SA * 1.003, 0.24, 'sine'],
    [SA * 1.5, 0.16, 'sine'],
    [SA * 2.001, 0.08, 'sine'],
  ]
  const nodes = voices.map(([frequency, level, type], index) => {
    const oscillator = new OscillatorNode(context, { frequency, type })
    const gain = new GainNode(context, { gain: level })
    const lfo = new OscillatorNode(context, { frequency: 0.05 + index * 0.023 })
    const depth = new GainNode(context, { gain: level * 0.35 })
    lfo.connect(depth).connect(gain.gain)
    oscillator.connect(gain).connect(out)
    oscillator.start()
    lfo.start()
    return { oscillator, lfo }
  })
  return () =>
    nodes.forEach(({ oscillator, lfo }) => {
      oscillator.stop(context.currentTime + FADE_SECONDS)
      lfo.stop(context.currentTime + FADE_SECONDS)
    })
}

/** Tanpura cycle: Pa, high Sa, high Sa, low Sa, plucked and left to ring. */
function tanpuraPulse(context: AudioContext, out: AudioNode): Stop {
  const cycle = [SA * 0.75, SA, SA * 1.002, SA / 2]
  const step = 0.95
  let next = context.currentTime + 0.05
  let index = 0

  const pluck = (frequency: number, at: number) => {
    const oscillator = new OscillatorNode(context, { frequency, type: 'sawtooth' })
    const filter = new BiquadFilterNode(context, { type: 'lowpass', Q: 6 })
    const gain = new GainNode(context, { gain: 0 })
    // The sweeping filter gives the buzzing "jawari" shimmer.
    filter.frequency.setValueAtTime(frequency * 12, at)
    filter.frequency.exponentialRampToValueAtTime(frequency * 3, at + 2.6)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.3, at + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, at + 3.2)
    oscillator.connect(filter).connect(gain).connect(out)
    oscillator.start(at)
    oscillator.stop(at + 3.3)
  }

  const schedule = () => {
    // After a suspended tab, skip what was missed instead of firing it all at once.
    next = Math.max(next, context.currentTime)
    while (next < context.currentTime + 0.6) {
      pluck(cycle[index % cycle.length], next)
      next += step
      index += 1
    }
  }
  schedule()
  const timer = window.setInterval(schedule, 200)
  return () => window.clearInterval(timer)
}

/**
 * All sound for the page. Nothing is created until `enable`, which must follow a
 * user gesture so browser autoplay policies are satisfied.
 */
export class AudioEngine {
  private context: AudioContext | null = null
  private master!: GainNode
  private musicGain!: GainNode
  private filter!: BiquadFilterNode
  private clickBuffer: AudioBuffer | null = null
  private loop: AudioBuffer | null = null
  private assets: Promise<void> | null = null
  private stopMusic: Stop | null = null
  private mood: AudioId | null = null
  /** Latest requested mood, which may change while files are still loading. */
  private wanted: AudioId = 'temple'
  private clickSource: ClickId = 'auto'
  private enabled = false
  private hidden = false
  private suspendTimer = 0
  private readonly ready = createCooldown(140)

  async enable(mood: AudioId, click: ClickId): Promise<void> {
    this.enabled = true
    this.wanted = mood
    this.clickSource = click
    const context = this.context ?? this.build()
    this.applyMaster()
    await this.loadAssets(context)
    // The visitor may have muted or changed mood while files were loading.
    if (this.enabled) this.setMood(this.wanted)
  }

  disable(): void {
    this.enabled = false
    this.applyMaster()
  }

  setHidden(hidden: boolean): void {
    this.hidden = hidden
    this.applyMaster()
  }

  setVelocity(velocity: number): void {
    if (!this.context || !this.enabled) return
    const { cutoff, swell } = velocityToMix(velocity)
    const now = this.context.currentTime
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.25)
    this.musicGain.gain.setTargetAtTime(MUSIC_LEVEL * swell, now, 0.35)
  }

  /** A one-off battle sound; silent while sound is off. */
  effect(name: Effect): void {
    const context = this.context
    if (!context || !this.enabled || this.hidden) return
    playEffect(context, this.master, name)
  }

  /** Short metallic bell, rate-limited per clicked element. */
  click(target: object): void {
    const context = this.context
    if (!context || !this.enabled || !this.ready(target, performance.now())) return
    const out = new GainNode(context, { gain: CLICK_LEVEL })
    out.connect(this.master)

    if (this.clickSource === 'auto' && this.clickBuffer) {
      const source = new AudioBufferSourceNode(context, { buffer: this.clickBuffer })
      source.connect(out)
      source.onended = () => out.disconnect()
      source.start()
      return
    }

    const now = context.currentTime
    // Inharmonic partials are what make struck metal sound like metal.
    for (const [ratio, level, decay] of [
      [1, 0.6, 0.5],
      [2.76, 0.3, 0.28],
      [5.4, 0.14, 0.14],
    ]) {
      const oscillator = new OscillatorNode(context, { frequency: 620 * ratio })
      const gain = new GainNode(context, { gain: 0 })
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(level, now + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.001, now + decay)
      oscillator.connect(gain).connect(out)
      oscillator.start(now)
      oscillator.stop(now + decay + 0.02)
    }
    window.setTimeout(() => out.disconnect(), 1000)
  }

  private build(): AudioContext {
    const context = new AudioContext()
    this.master = new GainNode(context, { gain: 0 })
    this.musicGain = new GainNode(context, { gain: MUSIC_LEVEL })
    this.filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: velocityToMix(0).cutoff })
    this.filter.connect(this.musicGain).connect(this.master).connect(context.destination)
    this.context = context
    return context
  }

  private loadAssets(context: AudioContext): Promise<void> {
    this.assets ??= (async () => {
      for (const url of shippedFiles([CLICK_FILE], __AUDIO_FILES__)) this.clickBuffer = await loadBuffer(context, url)
      for (const url of shippedFiles(LOOP_FILES, __AUDIO_FILES__)) {
        this.loop = await loadBuffer(context, url)
        if (this.loop) return
      }
    })()
    return this.assets
  }

  private setMood(mood: AudioId): void {
    const context = this.context
    if (!context || mood === this.mood) return
    this.stopMusic?.()
    this.stopMusic = null
    this.mood = mood
    if (mood === 'clicks') return

    // Each mood gets its own gain so switching cross-fades.
    const fade = new GainNode(context, { gain: 0 })
    fade.gain.linearRampToValueAtTime(1, context.currentTime + FADE_SECONDS)
    fade.connect(this.filter)

    let stop: Stop
    if (mood === 'temple' && this.loop) {
      const source = new AudioBufferSourceNode(context, { buffer: this.loop, loop: true })
      source.connect(fade)
      source.start()
      stop = () => source.stop(context.currentTime + FADE_SECONDS)
    } else {
      stop = mood === 'temple' ? templeDrone(context, fade) : tanpuraPulse(context, fade)
    }

    this.stopMusic = () => {
      // Drop the pending fade-in first, or it would pull the old mood back up.
      const now = context.currentTime
      fade.gain.cancelScheduledValues(now)
      fade.gain.setValueAtTime(fade.gain.value, now)
      fade.gain.setTargetAtTime(0, now, FADE_SECONDS / 4)
      stop()
      window.setTimeout(() => fade.disconnect(), FADE_SECONDS * 2000)
    }
  }

  private applyMaster(): void {
    const context = this.context
    if (!context) return
    const audible = this.enabled && !this.hidden
    window.clearTimeout(this.suspendTimer)
    if (audible) void context.resume()

    const gain = this.master.gain
    gain.cancelScheduledValues(context.currentTime)
    gain.setTargetAtTime(audible ? MASTER_LEVEL : 0, context.currentTime, FADE_SECONDS / 4)

    if (!audible) this.suspendTimer = window.setTimeout(() => void context.suspend(), FADE_SECONDS * 1500)
  }
}

export const audioEngine = new AudioEngine()
