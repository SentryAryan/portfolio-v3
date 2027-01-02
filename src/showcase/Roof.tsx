import type { CSSProperties, ReactNode } from 'react'

/*
 * A roof that says what the project is, drawn over its screen. Classes: `c` takes
 * the project's colour, `w` pale, `y` saffron, `k` dark; the rest stay open.
 */
const WAVE = [10, 18, 30, 16, 44, 62, 38, 70, 88, 52, 30, 64, 92, 74, 40, 58, 82, 46, 24, 54, 34, 48, 20, 12]
const span = (count: number) => Array.from({ length: count }, (_, i) => i)
const nth = (i: number) => ({ '--i': i }) as CSSProperties

const ROOFS: Record<string, ReactNode> = {
  loomstay: (
    <>
      <path className="c" d="M-14 100 200 22l214 78Z" />
      <path className="w" d="M288 54V20h30v45Z" />
      <rect className="w" x="282" y="12" width="42" height="9" />
      {span(3).map((i) => (
        <circle key={i} className="w smoke" style={nth(i)} cx={303 + i * 5} cy="2" r={6 + i * 2} />
      ))}
    </>
  ),
  qox: (
    <>
      <g className="crates">
        {[34, 124, 214, 304].map((x, i) => (
          <rect key={x} className={i === 1 ? 'y' : 'w'} x={x} y="48" width="58" height="32" />
        ))}
        <path d="M63 48v32M153 48v32M243 48v32M333 48v32" />
      </g>
      <rect className="c" x="-8" y="80" width="416" height="20" />
    </>
  ),
  viper: (
    <>
      <path d="M200 100V34" />
      <path className="waves" d="M150 58q50-46 100 0M164 66q36-34 72 0M136 50q64-60 128 0" />
      <circle className="c" cx="200" cy="32" r="9" />
    </>
  ),
  agentrail: (
    <>
      <path d="M22 86V34" />
      <circle className="c lamp" cx="22" cy="28" r="9" />
      <rect className="w" x="-2" y="82" width="404" height="18" />
      {span(10).map((i) => (
        <path key={i} className="k" d={`M${8 + i * 40} 100l12-18h16l-12 18Z`} />
      ))}
    </>
  ),
  securetrade: (
    <>
      <path className="w" d="M-14 100 200 40l214 60Z" />
      <circle className="c seal" cx="200" cy="78" r="13" />
    </>
  ),
  upscoverflow: (
    <>
      <rect className="w book" style={nth(0)} x="52" y="36" width="286" height="16" />
      <rect className="c book" style={nth(1)} x="36" y="52" width="300" height="16" />
      <rect className="w book" style={nth(2)} x="58" y="68" width="318" height="16" />
      <rect className="w book" style={nth(3)} x="24" y="84" width="348" height="16" />
    </>
  ),
  datarume: (
    <>
      <rect className="w" x="-6" y="70" width="412" height="30" />
      {span(9).map((i) => (
        <rect key={i} className={i % 2 ? 'k blink' : 'w blink'} style={nth(i)} x={14 + i * 42} y="46" width="30" height="24" />
      ))}
    </>
  ),
  chainhound: (
    <>
      <g className="sweep">
        <path strokeWidth="5" d="M218 62 262 100" />
        <circle className="w" cx="196" cy="42" r="32" />
        <circle cx="196" cy="42" r="23" />
      </g>
    </>
  ),
  propsearch: span(4).map((i) => <path key={i} className={i === 1 ? 'c rise' : 'w rise'} style={nth(i)} d={`M${i * 100} 100V62l50-36 50 36v38Z`} />),
  cartlyst: (
    <>
      <rect className="w" x="-6" y="40" width="412" height="10" />
      {span(8).map((i) => (
        <path key={i} className={i % 2 ? 'c flap' : 'w flap'} style={nth(i)} d={`M${i * 51.5 - 6} 50h51.5v32a25.75 18 0 0 1-51.5 0Z`} />
      ))}
    </>
  ),
  aschat: (
    <>
      <path className="c" d="M34 28H366V78H118L78 100V78H34Z" />
      <path d="M58 46H240M58 60H180" />
      {span(3).map((i) => (
        <circle key={i} className="w dot" style={nth(i)} cx={278 + i * 24} cy="54" r="7" />
      ))}
    </>
  ),
  eava: (
    <g className="bars">
      {WAVE.map((h, i) => (
        <path key={i} strokeWidth="4" style={nth(i)} d={`M${20 + i * 15.7} 100v${-h * 0.72}`} />
      ))}
    </g>
  ),
  legendsofhearts: (
    <>
      <path d="M300 60V12" />
      <path className="c flag" d="M300 12h44l-12 13 12 13h-44Z" />
      <path className="w" d="M-6 100V52H40V70H88V52h50V70h46V52h50V70h46V52h50V70h38V52h38v48Z" />
    </>
  ),
  clawkind: <path className="c claw" d="M-6 100 6 34 86 78H314L394 34l12 66Z" />,
  // Still going up: scaffolding and a crane.
  clearenergy: (
    <>
      <path strokeDasharray="4 4" d="M0 100V60H400v40M80 60v40M160 60v40M240 60v40M320 60v40" />
      <path d="M318 100V6M130 14H392M318 6 392 14M318 6 130 14" />
      <g className="hook">
        <path d="M160 14V44" />
        <rect className="y" x="142" y="44" width="36" height="26" />
      </g>
    </>
  ),
  // A chamber's dome.
  setuk: (
    <>
      <path className="c" d="M70 100a130 70 0 0 1 260 0Z" />
      <path d="M200 30V4M130 100V52M165 100V35M235 100V35M270 100V52" />
      <path className="c flag" d="M200 4h34l-9 9 9 9h-34Z" />
      <rect className="w" x="-6" y="90" width="412" height="10" />
    </>
  ),
  // A ballot going into its box.
  elections: (
    <>
      <g className="ballot">
        <path className="w" d="M164 58V14h72v44Z" />
        <path className="ink" d="M180 36l12 12 26-24" />
      </g>
      <rect className="c" x="60" y="58" width="280" height="42" />
      <path strokeWidth="5" d="M150 58h100" />
    </>
  ),
  // A rack of pods.
  inferpods: span(5).map((i) => (
    <g key={i} className="pod" style={nth(i)}>
      <rect className={i === 2 ? 'c' : 'w'} x={14 + i * 78} y="44" width="60" height="56" rx="28" />
      <path d={`M${30 + i * 78} 66h28M${30 + i * 78} 80h28`} />
    </g>
  )),
  // A voice: rising and falling.
  voiceindia: (
    <g className="bars">
      {[20, 34, 52, 30, 66, 84, 84, 66, 30, 52, 34, 20].map((h, i) => (
        <rect key={i} className={i % 2 ? 'c' : 'w'} style={nth(i)} x={20 + i * 31} y={100 - h} width="18" height={h} rx="9" />
      ))}
    </g>
  ),
  // A microphone on air.
  voiceindiaai: (
    <>
      <rect className="c" x="178" y="10" width="44" height="62" rx="22" />
      <path d="M160 46a40 40 0 0 0 80 0M200 86v14" />
      <path className="waves" d="M110 30q-24 22 0 44M290 30q24 22 0 44" />
    </>
  ),
  // A studio's saw-tooth roof.
  drewroberts: span(4).map((i) => <path key={i} className={i % 2 ? 'w pick' : 'c pick'} style={nth(i)} d={`M${i * 101 - 2} 100V40l101 60Z`} />),
}

export function Roof({ id }: { id: string }) {
  return (
    <svg className="roof" viewBox="0 0 400 100" aria-hidden="true">
      {ROOFS[id]}
    </svg>
  )
}
