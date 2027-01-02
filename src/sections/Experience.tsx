import type { CSSProperties, ReactNode } from 'react'
import { seeded } from '../breaks/drawing/space'
import { EDUCATION, JOBS } from '../data/experience'
import './experience.css'

/* Experience is drawn as ground: the newest layer on top, the oldest holding up the rest. */
const rnd = seeded(77)
const at = (value: number) => value.toFixed(1)
const marks = (count: number, width: number, mark: (x: number, y: number) => string) => {
  const [w, h] = [340, 170]
  const path = Array.from({ length: count }, () => mark(8 + rnd() * (w - 30), 12 + rnd() * (h - 20))).join('')
  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><path fill='none' stroke='#c9a24a' stroke-opacity='.6' stroke-width='${width}' stroke-linecap='round' stroke-linejoin='round' d='${path}'/></svg>`,
  )}")`
}

// Dashes, gravel, stones and rock, one kind to a layer.
const MARKS = [
  marks(30, 1.1, (x, y) => `M${at(x)} ${at(y)}l${at(6 + rnd() * 5)} -4`),
  marks(46, 3, (x, y) => `M${at(x)} ${at(y)}h.1`),
  marks(24, 1.1, (x, y) => `M${at(x)} ${at(y)}l4 -7 5 8Z`),
  marks(15, 1.1, (x, y) => {
    const length = 12 + rnd() * 16
    return `M${at(x)} ${at(y)}l${at(length)} ${at(-length * 0.4)} ${at(length * 0.4)} ${at(length * 0.5)}`
  }),
]

function Layer({ marks: ground, who, what, when }: { marks: string; who: ReactNode; what?: string; when: ReactNode }) {
  return (
    <li style={{ '--marks': ground } as CSSProperties}>
      <div className="strata-row">
        <p className="strata-who">{who}</p>
        {what ? <p className="strata-what">{what}</p> : <span />}
        <p className="strata-when">{when}</p>
      </div>
    </li>
  )
}

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-heading" className="strata">
      <div className="strata-intro">
        <h2 id="experience-heading" data-reveal className="font-display">
          A demo only has to work once.
        </h2>
        <div data-reveal>
          <p>A product has to work for everyone, on a bad network, at the worst moment.</p>
          <p>
            I build web and mobile products with TypeScript, Next.js, React Native, Node.js and Postgres, and I spend most of
            my care on the parts users never see.
          </p>
        </div>
      </div>
      <h3 className="sr-only">Experience</h3>
      <ol>
        {JOBS.map((job, index) => (
          <Layer
            key={job.company}
            marks={MARKS[index % 3]}
            who={
              <>
                <strong>{job.company}</strong> {job.role}
              </>
            }
            what={job.summary}
            when={
              <>
                {job.dates}
                <span>{job.place}</span>
              </>
            }
          />
        ))}
        <Layer
          marks={MARKS[3]}
          who={
            <>
              <strong>{EDUCATION.school}</strong> {EDUCATION.degree}
            </>
          }
          when={EDUCATION.year}
        />
      </ol>
    </section>
  )
}
