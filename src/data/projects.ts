export interface Project {
  name: string
  summary: string
  stack: string[]
  /** Optional live or repo link. */
  url?: string
}

export const PROJECTS: Project[] = [
  {
    name: 'LoomStay',
    summary: 'Full-stack mobile and web stay-booking platform.',
    stack: ['React Native', 'Expo', 'Supabase', 'Razorpay'],
  },
  {
    name: 'QOX',
    summary: 'Multi-service food, grocery, parcel and ride-hailing platform: backend and admin dashboard.',
    stack: ['Node.js', 'Express', 'TypeScript', 'Prisma', 'Supabase', 'Socket.io', 'Redis', 'Next.js'],
  },
  {
    name: 'Clear Energy',
    summary: 'Gas delivery platform backend with a multi-role admin dashboard.',
    stack: ['NestJS', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis', 'AWS S3', 'React', 'Expo'],
  },
  {
    name: 'AS Chat + App Builder',
    summary: 'AI playground with streaming chat, image generation and an in-browser WebContainer app builder.',
    stack: ['Next.js', 'Vercel AI SDK', 'OpenRouter', 'Clerk'],
  },
  {
    name: 'UPSC-Overflow',
    summary: 'Community Q&A platform for UPSC aspirants.',
    stack: ['Next.js 14', 'TypeScript', 'Clerk', 'MongoDB'],
  },
]
