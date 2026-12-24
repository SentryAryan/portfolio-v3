import { useEffect, useState } from 'react'
import { scrollState } from '../scroll/scrollState'

const SAMPLE_MS = 500

interface Reading {
  fps: number
  velocity: number
  progress: number
}

/** Live readouts measured from this page itself; nothing here is a made-up metric. */
export function Telemetry() {
  const [reading, setReading] = useState<Reading>({ fps: 0, velocity: 0, progress: 0 })

  useEffect(() => {
    let frames = 0
    let since = performance.now()
    let request = 0
    const count = (now: number) => {
      frames += 1
      if (now - since >= SAMPLE_MS) {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight
        setReading({
          fps: Math.round((frames * 1000) / (now - since)),
          velocity: Math.round(Math.abs(scrollState.velocity())),
          progress: scrollable > 0 ? Math.round((window.scrollY / scrollable) * 100) : 0,
        })
        frames = 0
        since = now
      }
      request = requestAnimationFrame(count)
    }
    request = requestAnimationFrame(count)
    return () => cancelAnimationFrame(request)
  }, [])

  const rows = [
    ['FPS', reading.fps],
    ['Scroll speed', reading.velocity],
    ['Depth', `${reading.progress}%`],
  ]

  return (
    <dl
      aria-hidden="true"
      className="pointer-events-none fixed bottom-4 right-4 z-20 hidden gap-5 border border-gold/25 bg-obsidian/85 px-4 py-2 font-mono text-[0.65rem] uppercase tracking-widest text-muted md:flex"
    >
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-2">
          <dt>{label}</dt>
          <dd className="min-w-8 text-ember">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
