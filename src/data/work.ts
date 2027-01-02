/** One page per project, at `/work/<id>`. A field left out is left off the page. */
export interface Work {
  id: string
  title: string
  summary: string
  kind: string
  stack: string[]
  cover?: string
  status?: string
  data?: string
  auth?: string
  solved?: string
  liveUrl?: string
  repoUrl?: string
  startingPoint?: string
  whatIChanged?: string
  whatHoldsNow?: string
}

export const WORK: Work[] = [
  {
    id: 'loomstay',
    title: 'LoomStay',
    summary: 'Describe a stay in one sentence, get ranked results and book it.',
    kind: 'Mobile and web',
    stack: ['React Native', 'Expo', 'Supabase', 'Razorpay'],
    cover: '/work/loomstay.webp',
    data: 'Supabase Postgres, accessed through database functions.',
    auth: 'Clerk; payment webhooks verified by HMAC signature.',
    solved: 'Double booking is impossible at the database level (exclusion constraint), and retried checkouts are idempotent.',
    repoUrl: 'https://github.com/SentryAryan/loom_stay',
    startingPoint: 'A booking app that began as screens with a mocked sign-in. Real accounts, data and payments came next, which is where double bookings and double charges happen.',
    whatIChanged: 'The price is computed on the server and payment signatures are verified with HMAC. An exclusion constraint stops two guests holding the same nights, and each checkout carries an idempotency key.',
    whatHoldsNow: 'A retried checkout returns the same hold, and a payment that cannot become a booking is refunded. Booking, account and host rules have unit tests. Payments run in Razorpay test mode.',
  },
  {
    id: 'qox',
    title: 'QOX',
    summary: 'Food, grocery, parcels and rides in one place, with live tracking.',
    kind: 'Backend and admin dashboard',
    stack: ['Node.js', 'Express', 'TypeScript', 'Prisma', 'Supabase', 'Socket.io', 'Redis', 'Next.js'],
    cover: '/work/qox.webp',
    data: 'Supabase through Prisma, with Redis alongside and Socket.io for live updates.',
  },
  {
    id: 'viper',
    title: 'Viper Network',
    summary: 'A layer-one network that relays requests to other chains through independent nodes.',
    kind: 'Network',
    stack: ['Go', 'Cosmos SDK', 'CometBFT', 'WebSocket'],
    cover: '/work/viper.webp',
    data: 'Consensus-safe chain state, with Merkle proofs to verify relayed work.',
    solved: 'A peer-to-peer RPC and WebSocket relayer, with agents doing the work off chain.',
  },
  {
    id: 'agentrail',
    title: 'AgentRail',
    summary: 'Spending rules for AI agents, enforced on chain before anything runs.',
    kind: 'AI guardrails',
    stack: ['Rust', 'Pinocchio', 'Solana'],
    cover: '/work/agentrail.webp',
    auth: 'Mandates name the allowed programs, instructions, limits and expiry.',
    solved: 'A cross-program check blocks an unauthorised action before it runs.',
  },
  {
    id: 'securetrade',
    title: 'SecureTrade',
    summary: 'Trade finance with conditional settlement and dispute arbitration on chain.',
    kind: 'Web3 platform',
    stack: ['Solidity', 'ERC-1155', 'Optimism', 'Next.js'],
    cover: '/work/securetrade.webp',
    data: 'Payment pledges held as ERC-1155 tokens in verified contracts.',
  },
  {
    id: 'upscoverflow',
    title: 'UPSC-Overflow',
    summary: 'A question and answer community for UPSC aspirants.',
    kind: 'Web app',
    stack: ['Next.js 14', 'TypeScript', 'Clerk', 'MongoDB'],
    cover: '/work/upscoverflow.webp',
    data: 'MongoDB, with server-side and HTTP caching for subject and tag metrics.',
    auth: 'Clerk.',
    solved: 'Database connections are reused across serverless invocations, and question lists are paginated.',
    liveUrl: 'https://upsc-overflow.vercel.app/',
    startingPoint: 'A deployed Q&A app that was slow. On a preview deploy the question list API took 8.3 seconds, and a question page took over 5 seconds to show its content.',
    whatIChanged: 'Per-item database queries became a single aggregation, with new indexes, caching and a reused connection. Pages now render on the server, in the same region as the database.',
    whatHoldsNow: 'On the preview deploy, a warm question page reached its largest contentful paint in about 1.25 seconds, down from 5.4. A small sample: one user, a few runs.',
  },
  {
    id: 'datarume',
    title: 'DataRume',
    summary: 'Auditable data rooms for diligence documents, opened by token.',
    kind: 'Web3 platform',
    stack: ['Solidity', 'ERC-721', 'AWS', 'Optimism'],
    cover: '/work/datarume.webp',
    data: 'Documents in AWS storage, including a customer’s own bucket; access recorded on chain.',
    auth: 'Email magic link and wallet; data tokens gate each room.',
  },
  {
    id: 'chainhound',
    title: 'ChainHound',
    summary: 'Paste a wallet address and follow where the funds came from and went.',
    kind: 'AI web app',
    stack: ['Next.js', 'OpenRouter', 'ENS'],
    cover: '/work/chainhound.webp',
    data: 'Live on-chain data, shown as a report and served through an API.',
  },
  {
    id: 'propsearch',
    title: 'Propsearch',
    summary: 'Property search to rent or buy, on iOS, iPad and Android.',
    kind: 'Mobile app',
    stack: ['React Native', 'Expo', 'Convex', 'Razorpay'],
    cover: '/work/propsearch.webp',
    data: 'Convex, with Razorpay subscriptions and push notifications.',
  },
  {
    id: 'cartlyst',
    title: 'Cartlyst',
    summary: 'Sportswear commerce with one catalogue across web and mobile.',
    kind: 'Commerce',
    stack: ['Next.js', 'React Native', 'Stripe', 'Supabase'],
    cover: '/work/cartlyst.webp',
    data: 'Supabase holds catalogue, price and stock for every device.',
    auth: 'Apple and Google sign-in.',
  },
  {
    id: 'aschat',
    title: 'AS Chat and App Builder',
    summary: 'An AI playground with streaming chat, image generation and an in-browser app builder.',
    kind: 'AI web app',
    stack: ['Next.js', 'Vercel AI SDK', 'OpenRouter', 'Clerk'],
    cover: '/work/aschat.webp',
    auth: 'Clerk.',
    liveUrl: 'https://ai-chat-frontend-two.vercel.app/',
    repoUrl: 'https://github.com/SentryAryan/AIChat',
  },
  {
    id: 'eava',
    title: 'Eava Voice Agent',
    summary: 'Spoken commands turned into calendar, Drive, email and phone actions.',
    kind: 'AI voice agent',
    stack: ['LiveKit', 'Python', 'Next.js'],
    cover: '/work/eava.webp',
    data: 'LiveKit carries the voice session in real time.',
  },
  {
    id: 'legendsofhearts',
    title: 'Legends of Hearts',
    summary: 'A multiplayer web3 game with quests driven by NFTs.',
    kind: 'Game',
    stack: ['Solidity', 'ERC-721', 'Ethers.js', 'Base'],
    cover: '/work/legendsofhearts.webp',
    data: 'Characters and rewards as ERC-721 tokens on Base.',
  },
  {
    id: 'elections',
    title: 'Elections of India',
    summary: 'Every Lok Sabha and Vidhan Sabha result since independence, searchable seat by seat and candidate by candidate.',
    kind: 'Data archive',
    stack: ['JavaScript', 'Data visualisation', 'Full stack'],
    cover: '/work/elections.webp',
    data: 'Lok Sabha results since 1952 and Vidhan Sabha results since 1951, shown as seat-dot charts and winner timelines for each state.',
    liveUrl: 'https://electionsofindia.org',
  },
  {
    id: 'clawkind',
    title: 'ClawKind',
    summary: 'A marketplace that connects pet owners with trusted care providers.',
    kind: 'Marketplace',
    stack: ['Next.js', 'React Native', 'Supabase', 'Razorpay'],
    cover: '/work/clawkind.webp',
    data: 'Supabase, with Razorpay payments and in-app support tickets.',
  },
  {
    id: 'clearenergy',
    title: 'Clear Energy',
    summary: 'Backend for a gas delivery platform with a multi-role admin dashboard.',
    kind: 'Backend and dashboard',
    stack: ['NestJS', 'Fastify', 'Prisma', 'PostgreSQL', 'Redis', 'AWS S3', 'React', 'Expo'],
    status: 'In development',
    data: 'PostgreSQL through Prisma, with Redis and background job queues.',
    auth: 'JWT sessions with role-based access.',
    solved: 'Concurrent wallet and quantity updates stay consistent through row-level locks.',
  },
]
