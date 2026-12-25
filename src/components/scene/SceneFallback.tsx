import { useEffect } from 'react'
import { finishBoot } from '../../boot'

/** Static Gada silhouette, for when WebGL is unavailable or the scene fails. */
export function SceneFallback() {
  useEffect(finishBoot, [])

  return (
    <div className="flex h-full items-center justify-center lg:justify-end lg:pr-[18vw]">
      <svg viewBox="0 0 200 520" className="h-[70vh] opacity-70 drop-shadow-[0_0_60px_rgba(255,107,0,0.55)]" aria-hidden="true">
        <defs>
          <linearGradient id="gada-metal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f0cf6a" />
            <stop offset="0.5" stopColor="#ff6b00" />
            <stop offset="1" stopColor="#5a2400" />
          </linearGradient>
        </defs>
        <g fill="url(#gada-metal)">
          <path d="M100 8 L112 52 L100 62 L88 52 Z" />
          <rect x="72" y="60" width="56" height="18" rx="9" />
          <circle cx="100" cy="160" r="88" />
          <path d="M40 270 Q70 236 100 250 Q130 236 160 270 Q128 262 100 286 Q72 262 40 270 Z" />
          <rect x="89" y="270" width="22" height="190" rx="8" />
          <rect x="80" y="330" width="40" height="10" rx="5" />
          <rect x="80" y="430" width="40" height="10" rx="5" />
          <circle cx="100" cy="476" r="22" />
          <path d="M90 496 L110 496 L100 516 Z" />
        </g>
        <rect x="10" y="154" width="180" height="12" rx="6" fill="#d4af37" />
      </svg>
    </div>
  )
}
