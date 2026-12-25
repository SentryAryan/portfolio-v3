import { SHOWCASE, type Shipped } from './showcase'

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
  /** What opens when the card is pressed. A project with no screen to show has none. */
  view?: Shipped
}

const gallery = (name: string): Shipped | undefined => SHOWCASE.find((work) => work.name === name)

type Screen = Omit<Shipped, 'image' | 'links'> & { file: string; live: string; label?: string }

const screen = ({ file, live, label = 'Live site', ...work }: Screen): Shipped => ({
  ...work,
  image: `/work/${file}.webp`,
  links: [{ label, url: live }],
})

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
    view: gallery('Loom Stay'),
  },
  {
    name: 'QOX',
    summary: 'Multi-service food, grocery, parcel and ride-hailing platform: backend and admin dashboard.',
    stack: ['Node.js', 'Express', 'TypeScript', 'Prisma', 'Supabase', 'Socket.io', 'Redis', 'Next.js'],
    tags: ['Scale', 'Realtime'],
    // TODO(Aryan): add auth and the bottleneck you solved.
    architecture: { data: 'Supabase through Prisma, with Redis alongside and Socket.io for live updates.' },
    view: gallery('QOX'),
  },
  {
    name: 'Viper Network',
    summary: 'A layer-one network that relays requests to other chains through independent nodes.',
    stack: ['Go', 'Cosmos SDK', 'CometBFT', 'WebSocket'],
    tags: ['Scale', 'Realtime'],
    architecture: {
      data: 'Consensus-safe chain state, with Merkle proofs to verify relayed work.',
      problem: 'A peer-to-peer RPC and WebSocket relayer, with agents doing the work off chain.',
    },
    view: screen({
      file: 'viper',
      name: 'Viper Network',
      kind: 'Web3 · infrastructure',
      summary: 'A custom Cosmos SDK chain for decentralised physical infrastructure.',
      service: 'Blockchain protocol engineering',
      platforms: 'Network, relayer and agents',
      stack: 'Go, Cosmos SDK, CometBFT, IBC',
      timeline: '16 to 24 weeks',
      built: ['A custom layer-one chain', 'Merkle proof verification', 'A peer-to-peer RPC and WebSocket relayer', 'Off-chain agents'],
      live: 'https://www.vipernet.xyz/',
    }),
  },
  {
    name: 'SecureTrade',
    summary: 'Trade finance with conditional settlement and dispute arbitration on chain.',
    stack: ['Solidity', 'ERC-1155', 'Optimism', 'Next.js'],
    tags: ['Scale'],
    architecture: { data: 'Payment pledges held as ERC-1155 tokens in verified contracts.' },
    view: screen({
      file: 'securetrade',
      name: 'SecureTrade',
      kind: 'Web3 · finance',
      summary: 'An enterprise platform that finances trade through on-chain payment pledges.',
      service: 'Trade-finance platform',
      platforms: 'Trader, underwriter and resolver apps',
      stack: 'Solidity, ERC-1155, Optimism, React, Next.js',
      timeline: '16 to 24 weeks',
      built: ['Conditional settlement', 'Credit and underwriting screens', 'Dispute arbitration'],
      live: 'https://securetrade-docs.skutron.com/',
      label: 'Documentation',
    }),
  },
  {
    name: 'DataRume',
    summary: 'Auditable data rooms for diligence documents, opened by token.',
    stack: ['Solidity', 'ERC-721', 'AWS', 'Optimism'],
    tags: ['Scale'],
    architecture: {
      data: 'Documents in AWS storage, including a customer’s own bucket; access recorded on chain.',
      auth: 'Email magic link and wallet; data tokens gate each room.',
    },
    view: screen({
      file: 'datarume',
      name: 'DataRume',
      kind: 'Web3 · data rooms',
      summary: 'Secure, token-gated data sharing for enterprise diligence.',
      service: 'Token-gated data rooms',
      platforms: 'Web and contracts',
      stack: 'Solidity, ERC-721, AWS, Optimism',
      timeline: '10 to 14 weeks',
      built: ['Data rooms as NFTs', 'Access tokens for viewers', 'An audit trail', 'Private networks and personal buckets'],
      live: 'https://datarume.blocsuite.xyz/',
      label: 'Documentation',
    }),
  },
  {
    name: 'AS Chat + App Builder',
    summary: 'AI playground with streaming chat, image generation and an in-browser WebContainer app builder.',
    stack: ['Next.js', 'Vercel AI SDK', 'OpenRouter', 'Clerk'],
    tags: ['AI', 'Realtime'],
    // TODO(Aryan): add the data store and the bottleneck you solved.
    architecture: { auth: 'Clerk.' },
    view: screen({
      file: 'aschat',
      name: 'AS Chat + App Builder',
      kind: 'AI · playground',
      summary: 'Chat with models, generate images and build apps in the browser.',
      service: 'AI product with an in-browser builder',
      platforms: 'Web',
      stack: 'Next.js, Vercel AI SDK, OpenRouter, Clerk',
      timeline: '5 to 7 weeks',
      built: ['Streaming chat', 'Image generation', 'An app builder running on WebContainer'],
      live: 'https://ai-chat-frontend-two.vercel.app',
    }),
  },
  {
    name: 'Eava Voice Agent',
    summary: 'Spoken commands turned into calendar, Drive, email and phone actions.',
    stack: ['LiveKit', 'Python', 'Next.js'],
    tags: ['AI', 'Realtime'],
    architecture: { data: 'LiveKit carries the voice session in real time.' },
    view: screen({
      file: 'eava',
      name: 'Eava Voice Agent',
      kind: 'AI · voice',
      summary: 'A voice-first assistant that gets business tasks done.',
      service: 'Real-time AI voice agent',
      platforms: 'Web',
      stack: 'Next.js, Python, LiveKit',
      timeline: '4 to 6 weeks',
      built: ['Real-time voice conversation', 'Calendar and Drive actions', 'Email and phone calls'],
      live: 'https://v0-ground-shaker-voice-agent.vercel.app/',
    }),
  },
  {
    name: 'ChainHound',
    summary: 'Traces where funds moved from any wallet, with AI risk scoring.',
    stack: ['Next.js', 'OpenRouter', 'ENS'],
    tags: ['AI'],
    architecture: { data: 'Live on-chain data, shown as a report and served through an API.' },
    view: gallery('ChainHound'),
  },
  {
    name: 'AgentRail',
    summary: 'On-chain spending rules that an AI agent cannot step around.',
    stack: ['Rust', 'Pinocchio', 'Solana'],
    tags: ['AI'],
    architecture: {
      auth: 'Mandates name the allowed programs, instructions, limits and expiry.',
      problem: 'A cross-program check blocks an unauthorised action before it runs.',
    },
    view: gallery('AgentRail'),
  },
  {
    name: 'Propsearch',
    summary: 'Rent and buy property search for iOS, iPad and Android.',
    stack: ['React Native', 'Expo', 'Convex', 'Razorpay'],
    tags: ['Scale'],
    architecture: { data: 'Convex, with Razorpay subscriptions and push notifications.' },
    view: gallery('Propsearch'),
  },
  {
    name: 'Cartlyst',
    summary: 'Sportswear commerce with one catalogue across web and mobile.',
    stack: ['Next.js', 'React Native', 'Stripe', 'Supabase'],
    tags: ['Scale'],
    architecture: { data: 'Supabase holds catalogue, price and stock for every device.', auth: 'Apple and Google sign-in.' },
    view: gallery('Cartlyst'),
  },
  {
    name: 'ClawKind',
    summary: 'Pet-care marketplace with customer, provider and admin sides.',
    stack: ['Next.js', 'React Native', 'Supabase', 'Razorpay'],
    tags: ['Scale'],
    architecture: { data: 'Supabase, with Razorpay payments and in-app support tickets.' },
    view: gallery('ClawKind'),
  },
  {
    name: 'Legends of Hearts',
    summary: 'A multiplayer web3 game with quests driven by NFTs.',
    stack: ['Solidity', 'ERC-721', 'Ethers.js', 'Base'],
    tags: ['Realtime'],
    architecture: { data: 'Characters and rewards as ERC-721 tokens on Base.' },
    view: screen({
      file: 'legendsofhearts',
      name: 'Legends of Hearts',
      kind: 'Web3 · game',
      summary: 'A multiplayer game with NFT quests and in-game rewards.',
      service: 'Web3 game development',
      platforms: 'Web',
      stack: 'Solidity, ERC-721, Ethers.js, Base',
      timeline: '12 to 16 weeks',
      built: ['NFT-driven quests', 'In-game rewards', 'Multiplayer play'],
      live: 'https://www.legendsofhearts.com/',
    }),
  },
  {
    name: 'Elections of India',
    summary: 'Every Lok Sabha and Vidhan Sabha result since 1951, searchable.',
    stack: ['JavaScript', 'Data visualisation'],
    tags: ['Scale'],
    architecture: { data: 'Results by seat and candidate, with winner timelines per state.' },
    view: gallery('Elections of India'),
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
    view: screen({
      file: 'upscoverflow',
      name: 'UPSC-Overflow',
      kind: 'Web · community',
      summary: 'Questions and answers for UPSC aspirants, filed by subject and tag.',
      service: 'Community Q&A platform',
      platforms: 'Web',
      stack: 'Next.js 14, TypeScript, Clerk, MongoDB',
      timeline: '5 to 7 weeks',
      built: ['Questions, answers and votes', 'Subjects and tags', 'Search, sorting and pages'],
      live: 'https://upsc-overflow.vercel.app',
    }),
  },
  // Last while it has no screen to open, so card numbers match the dialog's count.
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
]

export function filterProjects(projects: readonly Project[], filter: Filter): Project[] {
  return projects.filter((project) => filter === 'All' || project.tags.includes(filter))
}
