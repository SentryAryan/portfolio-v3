/**
 * Drop a .glb into /public/models and set this to e.g. '/models/gada.glb'.
 * `null` keeps the procedural Gada.
 */
export const GADA_MODEL_URL: string | null = null

export const PROFILE = {
  name: 'Aryan Srivastava',
  role: 'Full Stack Engineer',
  tagline: 'Taking AI-built apps from demo to lakhs of users.',
} as const

export const LINKS = {
  github: 'https://github.com/SentryAryan',
  portfolio: 'https://portfolio-delta-ruddy-21.vercel.app/projects',
  email: 'aryansri20011967@gmail.com',
  phone: '8707392404',
  /** Set to your profile URL; `null` renders a "coming soon" placeholder. */
  linkedin: null as string | null,
}
