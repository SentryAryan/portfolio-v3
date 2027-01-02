import type { CSSProperties, ReactNode } from 'react'

/*
 * What holds a project up, drawn as the room under it. It moves while its card
 * is pointed at or focused. Classes for colour are the roofs': `c` the project's,
 * `w` pale, `y` saffron, `k` dark.
 */
const span = (count: number) => Array.from({ length: count }, (_, i) => i)
const WAVE = [10, 18, 30, 16, 44, 62, 38, 70, 88, 52, 30, 64, 92, 74, 40, 58, 82, 46, 24, 54, 34, 48, 20, 12]
const nth = (i: number) => ({ '--i': i }) as CSSProperties

/** Someone small, standing on the floor at `x`. The figure is drawn once, by `Figures`. */
function Person({ x, y = 92, look = 'a', className }: { x: number; y?: number; look?: 'a' | 'b' | 'c'; className?: string }) {
  return <use className={className} href={`#fig-${look}`} x={x} y={y} width="14" height="32" />
}

const DROPS = ['M44 0C44 52 156 36 160 82', 'M128 0C128 40 168 44 170 82', 'M224 0C224 40 184 44 182 82', 'M308 0C308 52 196 36 192 82']
const BRICKS = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [3, 2], [4, 2], [5, 2], [4, 3]]

const ROOMS: Record<string, ReactNode> = {
  // A door swings open for the people waiting.
  loomstay: (
    <>
      <rect className="y" x="154" y="44" width="44" height="80" />
      <g className="leaf">
        <rect className="c" x="154" y="44" width="44" height="80" />
        <path className="k" d="M176 76a6 6 0 1 1 .1 0l4 16h-8Z" />
      </g>
      {[22, 50, 78, 106].map((x, i) => (
        <Person key={x} x={x} look={i % 2 ? 'b' : 'a'} />
      ))}
      {[228, 256, 284, 312].map((x, i) => (
        <Person key={x} x={x} look={i % 2 ? 'a' : 'c'} />
      ))}
    </>
  ),
  // Four streams into one hopper.
  qox: (
    <>
      {DROPS.map((d) => (
        <path key={d} d={d} />
      ))}
      <g className="drops">
        {DROPS.map((d, i) => (
          <circle key={d} className="y" r="6" style={{ offsetPath: `path('${d}')`, ...nth(i) }} />
        ))}
      </g>
      <path className="c" d="M128 80h96l-12 36h-72Z" />
      <circle className="k" cx="152" cy="119" r="5" />
      <circle className="k" cx="200" cy="119" r="5" />
      <Person x={84} />
      <Person x={254} look="b" />
    </>
  ),
  // A network with a way round the broken link.
  viper: (
    <>
      <path className="flow" d="M44 34 124 86 180 28 316 44" />
      <path className="gone" d="M124 86 240 92 316 44M180 28 240 92" />
      {[[44, 34], [124, 86], [180, 28], [316, 44]].map(([x, y]) => (
        <circle key={x} className="c" cx={x} cy={y} r="13" />
      ))}
      <circle className="w" cx="240" cy="92" r="13" />
    </>
  ),
  // A barrier that drops before the spending gets through.
  agentrail: (
    <>
      <g className="arm">
        <path className="k" d="M66 62H222v11H66Z" />
        <path className="c" d="M82 62h20v11H82ZM122 62h20v11h-20ZM162 62h20v11h-20Z" />
      </g>
      <rect className="c" x="216" y="46" width="18" height="78" />
      <Person x={30} />
      <g className="spend">
        <circle className="c" cx="298" cy="102" r="21" />
        <path d="M291 98h14M291 106h14" />
      </g>
    </>
  ),
  securetrade: (
    <>
      <path d="M176 22V124M146 124h60" />
      <g className="beam">
        <path d="M66 36H286" />
        <path className="c" d="M66 36 34 88a34 16 0 0 0 64 0ZM286 36 254 88a34 16 0 0 0 64 0Z" />
      </g>
      <Person x={140} />
      <Person x={200} look="b" />
    </>
  ),
  // Pages being laid out in rows.
  upscoverflow: (
    <g className="pages">
      {span(12).map((i) => {
        const [r, c] = [Math.floor(i / 4), i % 4]
        return (
          <g key={i} style={nth(i)}>
            <rect className={(r + c) % 3 === 1 ? 'c' : 'w'} x={18 + c * 82 - r * 4} y={16 + r * 34} width={68 + ((r * c) % 2) * 6} height="22" />
            <path className="ink" d={`M${28 + c * 82 - r * 4} ${27 + r * 34}h${30 + ((r + c) % 3) * 8}`} />
          </g>
        )
      })}
    </g>
  ),
  // Lockers, one of them yours.
  datarume: span(18).map((i) => {
    const [r, c] = [Math.floor(i / 6), i % 6]
    const mine = r === 1 && c === 3
    return (
      <g key={i} className={mine ? 'mine' : undefined}>
        <rect className={mine ? 'k' : 'w'} x={20 + c * 54} y={10 + r * 37} width="42" height="29" />
        <circle className={mine ? 'y' : 'k'} cx={41 + c * 54} cy={24.5 + r * 37} r="3.5" />
      </g>
    )
  }),
  // A trail followed to where it ends.
  chainhound: (
    <>
      <path className="trail" pathLength="1" d="M34 88 92 40 156 82 222 28 270 72 320 34" />
      {[[34, 88], [92, 40], [156, 82], [222, 28], [270, 72]].map(([x, y]) => (
        <circle key={x} className="w" cx={x} cy={y} r="9" />
      ))}
      <circle className="c" cx="320" cy="34" r="11" />
    </>
  ),
  propsearch: span(6).map((i) => <path key={i} className={i === 2 ? 'c pick' : 'w'} d={`M${22 + i * 54} 124V${[80, 68, 60, 82, 72, 58][i]}l19-20 19 20V124Z`} />),
  // Two shelves of goods.
  cartlyst: (
    <>
      <path d="M14 56H338M14 112H338" />
      {span(20).map((i) => {
        const [r, c] = [Math.floor(i / 10), i % 10]
        const height = 22 + ((c * 7 + r * 5) % 4) * 6
        return <rect key={i} className={(c + r * 3) % 5 === 1 ? 'c hop' : 'w'} style={nth(c)} x={22 + c * 32} y={56 + r * 56 - height} width="21" height={height} />
      })}
    </>
  ),
  aschat: (
    <g className="bricks">
      {BRICKS.map(([x, y], i) => (
        <rect key={i} className={i % 4 === 1 ? 'c' : 'w'} style={nth(i)} x={22 + x * 44 + (y % 2) * 14} y={100 - y * 24} width="44" height="24" />
      ))}
    </g>
  ),
  eava: (
    <g className="bars">
      {[...WAVE, ...WAVE.slice(4, 10)].map((h, i) => (
        <path key={i} className="thick" style={nth(i)} d={`M${24 + i * 10.5} ${62 - h * 0.42}v${h * 0.84}`} />
      ))}
    </g>
  ),
  // A podium and the room around it.
  legendsofhearts: (
    <>
      <path className="w" d="M26 124V108h60V96h60v28ZM206 124V104h60v8h60v12Z" />
      <rect className="c" x="146" y="68" width="60" height="56" />
      <Person x={169} y={36} look="c" className="jump" />
      <Person x={50} y={76} />
      <Person x={108} y={64} look="b" />
      <Person x={230} y={72} />
      <Person x={290} y={80} look="b" />
    </>
  ),
  clawkind: span(5).map((i) => (
    <g key={i} className={i === 3 ? 'pick' : undefined}>
      <path className={i === 3 ? 'c' : 'w'} d={`M${26 + i * 62} 124V72l26-24 26 24v52Z`} />
      <path className="k" d={`M${40 + i * 62} 124V98a12 12 0 0 1 24 0v26Z`} />
    </g>
  )),
  // Cylinders being refilled.
  clearenergy: (
    <>
      {span(5).map((i) => (
        <g key={i}>
          <path className="w" d={`M${28 + i * 46} 124V62q0-14 17-14t17 14v62Z`} />
          <path className={i % 2 ? 'c gas' : 'y gas'} style={nth(i)} d={`M${28 + i * 46} 124V${[82, 70, 94, 76, 88][i]}h34V124Z`} />
          <path d={`M${40 + i * 46} 48v-8h10v8`} />
        </g>
      ))}
      <Person x={276} />
      <Person x={306} look="c" />
    </>
  ),
  // Benches facing the chair.
  setuk: (
    <>
      <rect className="c" x="154" y="40" width="44" height="30" />
      <Person x={169} y={20} look="c" className="jump" />
      {[[118, 80], [86, 98], [54, 116]].map(([r, y], i) => (
        <path key={y} className={i === 1 ? 'c' : 'w'} d={`M${176 - r - 50} ${y - 12}q${r + 50} ${44 - i * 8} ${2 * r + 100} 0v8q-${r + 50} ${44 - i * 8}-${2 * r + 100} 0Z`} />
      ))}
    </>
  ),
  // A count, one column at a time.
  elections: (
    <>
      <path d="M22 118H330" />
      <g className="bars">
        {[46, 72, 38, 96, 58, 80].map((h, i) => (
          <rect key={i} className={i === 3 ? 'c' : 'w'} style={nth(i)} x={36 + i * 48} y={118 - h} width="30" height={h} />
        ))}
      </g>
    </>
  ),
  // Models running on a rack.
  inferpods: (
    <>
      {span(3).map((r) => (
        <g key={r}>
          <rect className="k" x="24" y={14 + r * 37} width="304" height="28" rx="4" />
          {span(9).map((c) => (
            <rect key={c} className={(r + c) % 4 === 0 ? 'c hop' : 'w'} style={nth(c)} x={36 + c * 26} y={20 + r * 37} width="18" height="16" rx="3" />
          ))}
          <circle className="y" cx="308" cy={28 + r * 37} r="4" />
        </g>
      ))}
    </>
  ),
  // One voice to another.
  voiceindia: (
    <>
      <Person x={24} />
      <Person x={314} look="b" />
      <g className="bars">
        {WAVE.slice(0, 21).map((h, i) => (
          <path key={i} className="thick" style={nth(i)} d={`M${60 + i * 11.6} ${66 - h * 0.34}v${h * 0.68}`} />
        ))}
      </g>
    </>
  ),
  // A call passing through the agent.
  voiceindiaai: (
    <>
      <path className="flow" d="M50 62H150M202 62H302" />
      <rect className="c" x="150" y="36" width="52" height="52" rx="12" />
      <path className="ink" d="M164 56v12M176 46v32M188 56v12" />
      <circle className="w" cx="34" cy="62" r="18" />
      <circle className="y" cx="318" cy="62" r="18" />
    </>
  ),
  // A wall of framed work.
  drewroberts: (
    <>
      {[[26, 18, 62, 80], [104, 34, 84, 50], [204, 14, 46, 94], [266, 30, 60, 62]].map(([x, y, w, h], i) => (
        <g key={x} className={i === 1 ? 'pick' : undefined}>
          <rect className="w" x={x} y={y} width={w} height={h} />
          <rect className={i % 2 ? 'c' : 'y'} x={x + 8} y={y + 8} width={w - 16} height={h - 16} />
        </g>
      ))}
      <path d="M14 124H338" />
    </>
  ),
}

export function Basement({ id }: { id: string }) {
  return (
    <svg className="basement" viewBox="0 0 352 124" aria-hidden="true">
      {ROOMS[id]}
    </svg>
  )
}
