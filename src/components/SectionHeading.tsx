interface SectionHeadingProps {
  id: string
  eyebrow: string
  title: string
}

export function SectionHeading({ id, eyebrow, title }: SectionHeadingProps) {
  return (
    <div data-reveal>
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-ember">{eyebrow}</p>
      <h2 id={id} className="font-display text-3xl font-bold leading-tight text-parchment sm:text-5xl">
        {title}
      </h2>
      <div className="mt-5 h-px w-24 bg-gradient-to-r from-saffron via-gold to-transparent" />
    </div>
  )
}
