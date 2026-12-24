export interface StackGroup {
  title: string
  items: string[]
}

export const STACK: StackGroup[] = [
  { title: 'Frontend / Mobile', items: ['Next.js', 'React', 'React Native', 'Expo', 'TypeScript'] },
  { title: 'Backend / Database', items: ['Node.js', 'NestJS', 'PostgreSQL', 'Supabase', 'Prisma', 'Redis'] },
  { title: 'Infra / AI', items: ['Docker', 'AWS', 'Vercel AI SDK', 'OpenRouter'] },
]
