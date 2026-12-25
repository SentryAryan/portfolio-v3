import { Cloud } from 'lucide-react'
import { SectionHeading } from '../components/SectionHeading'
import { STACK, type Tool } from '../data/stack'

/** Below this brightness a brand colour would vanish into the dark card. */
const DIM = 90

function brandColor(hex: string): string {
  const [red, green, blue] = [0, 2, 4].map((at) => parseInt(hex.slice(at, at + 2), 16))
  return 0.299 * red + 0.587 * green + 0.114 * blue < DIM ? 'var(--color-parchment)' : `#${hex}`
}

function ToolIcon({ icon }: { icon: Tool['icon'] }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-gold/20 bg-obsidian/70" aria-hidden="true">
      {icon ? (
        <svg viewBox="0 0 24 24" className="size-4" fill={brandColor(icon.hex)}>
          <path d={icon.path} />
        </svg>
      ) : (
        <Cloud size={16} className="text-ember" />
      )}
    </span>
  )
}

export function TechStack() {
  return (
    <section id="stack" aria-labelledby="stack-heading" className="section-pad flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="lg:ml-auto lg:max-w-2xl">
          <SectionHeading id="stack-heading" eyebrow="Tech stack" title="The tools I wield." />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {STACK.map((group) => (
              <div key={group.title} data-reveal className="glass p-5">
                <h3 className="border-b border-gold/25 pb-3 text-sm font-semibold uppercase tracking-wider text-gold">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-3 text-sm text-parchment">
                  {group.items.map((item) => (
                    <li key={item.name} className="flex items-center gap-3">
                      <ToolIcon icon={item.icon} />
                      {item.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
