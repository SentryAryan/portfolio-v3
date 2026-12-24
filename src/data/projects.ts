export const FILTERS = ['All', 'Scale', 'Realtime', 'AI'] as const
export type Filter = (typeof FILTERS)[number]

/** Rows of the architecture drawer. A missing row is simply not shown. */
export interface Architecture {
  data?: string
  auth?: string
  problem?: string
}

export interface Project {
  name: string
  summary: string
  stack: string[]
  tags: Exclude<Filter, 'All'>[]
  architecture: Architecture
  /** Optional live or repo link. */
  url?: string
}

export const PROJECTS: Project[] = [
  {
    name: 'LoomStay',
    summary: 'Full-stack mobile and web stay-booking platform.',
    stack: ['React Native', 'Expo', 'Supabase', 'Razorpay'],
    tags: ['Scale'],
    architecture: {
      data: 'Supabase Postgres, accessed through database functions.',
      auth: 'Clerk; payment webhooks verified by HMAC signature.',
      problem:
        'Double booking is impossible at the database level (exclusion constraint), and retried checkouts are idempotent.',
    },
  },
  {
    name: 'QOX',
    summary: 'Multi-service food, grocery, parcel and ride-hailing platform: backend and admin dashboard.',
    stack: ['Node.js', 'Express', 'TypeScript', 'Prisma', 'Supabase', 'Socket.io', 'Redis', 'Next.js'],
    tags: ['Scale', 'Realtime'],
    // TODO(Aryan): add auth and the bottleneck you solved.
    architecture: { data: 'Supabase through Prisma, with Redis alongside and Socket.io for live updates.' },
  },
  {
    name: 'Clear Energy',
    summary: 'Gas delivery platform backend with a multi-role admin dashboard.',
    stack: ['NestJS', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis', 'AWS S3', 'React', 'Expo'],
    tags: ['Scale'],
    architecture: {
      data: 'PostgreSQL through Prisma, with Redis and background job queues.',
      auth: 'JWT sessions with role-based access.',
      problem: 'Concurrent wallet and quantity updates stay consistent through row-level locks.',
    },
  },
  {
    name: 'AS Chat + App Builder',
    summary: 'AI playground with streaming chat, image generation and an in-browser WebContainer app builder.',
    stack: ['Next.js', 'Vercel AI SDK', 'OpenRouter', 'Clerk'],
    tags: ['AI', 'Realtime'],
    // TODO(Aryan): add the data store and the bottleneck you solved.
    architecture: { auth: 'Clerk.' },
  },
  {
    name: 'UPSC-Overflow',
    summary: 'Community Q&A platform for UPSC aspirants.',
    stack: ['Next.js 14', 'TypeScript', 'Clerk', 'MongoDB'],
    tags: ['Scale', 'Realtime'],
    architecture: {
      data: 'MongoDB, with server-side and HTTP caching for subject and tag metrics.',
      auth: 'Clerk, checked in route handlers.',
      problem: 'Database connections are reused across serverless invocations, and question lists are paginated.',
    },
  },
]

export function filterProjects(projects: readonly Project[], filter: Filter): Project[] {
  return projects.filter((project) => filter === 'All' || project.tags.includes(filter))
}
