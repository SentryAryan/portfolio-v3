import {
  siDocker,
  siExpo,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siOpenrouter,
  siPostgresql,
  siPrisma,
  siReact,
  siRedis,
  siSupabase,
  siTypescript,
  siVercel,
} from 'simple-icons'

export interface Tool {
  name: string
  /** A Simple Icons mark (CC0). Left out where the set has none. */
  icon?: { path: string; hex: string }
}

export interface StackGroup {
  title: string
  items: Tool[]
}

export const STACK: StackGroup[] = [
  {
    title: 'Frontend / Mobile',
    items: [
      { name: 'Next.js', icon: siNextdotjs },
      { name: 'React', icon: siReact },
      { name: 'React Native', icon: siReact },
      { name: 'Expo', icon: siExpo },
      { name: 'TypeScript', icon: siTypescript },
    ],
  },
  {
    title: 'Backend / Database',
    items: [
      { name: 'Node.js', icon: siNodedotjs },
      { name: 'NestJS', icon: siNestjs },
      { name: 'PostgreSQL', icon: siPostgresql },
      { name: 'Supabase', icon: siSupabase },
      { name: 'Prisma', icon: siPrisma },
      { name: 'Redis', icon: siRedis },
    ],
  },
  {
    title: 'Infra / AI',
    items: [
      { name: 'Docker', icon: siDocker },
      // Amazon asked for its marks to be left out of the set.
      { name: 'AWS' },
      { name: 'Vercel AI SDK', icon: siVercel },
      { name: 'OpenRouter', icon: siOpenrouter },
    ],
  },
]
