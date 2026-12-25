/**
 * Shipped work in the gallery. Each project is also offered as a service, shown
 * when its card is opened. Screens are captures of the products, in public/work/.
 */
export interface Shipped {
  name: string
  kind: string
  summary: string
  image: string
  /** The project told as a service a client could ask for. */
  service: string
  platforms: string
  stack: string
  /** An estimate for a build of this size, not a record of how long this one took. */
  timeline: string
  built: readonly string[]
  links: readonly { label: string; url: string }[]
}

const shipped = (file: string, project: Omit<Shipped, 'image'>): Shipped => ({ ...project, image: `/work/${file}.webp` })
const site = (url: string) => ({ label: 'Live site', url })

export const SHOWCASE: readonly Shipped[] = [
  shipped('loomstay', {
    name: 'Loom Stay',
    kind: 'Mobile + web',
    summary: 'Describe a stay in one sentence, get ranked results and book it.',
    service: 'AI-powered booking marketplace',
    platforms: 'Web, Android, iOS',
    stack: 'Expo, React Native, Convex, TypeScript',
    timeline: '8 to 10 weeks',
    built: ['One-sentence search with ranked results', 'Bookings paid through Razorpay', 'A host dashboard for stays, dates and bookings', 'Push notifications'],
    links: [{ label: 'Web app', url: 'https://loom-stay.expo.app' }],
  }),
  shipped('propsearch', {
    name: 'Propsearch',
    kind: 'Mobile',
    summary: 'Property search to rent or buy, on iOS and Android.',
    service: 'Property discovery app',
    platforms: 'iOS, iPad, Android',
    stack: 'Expo, React Native, Convex, Razorpay',
    timeline: '8 to 10 weeks',
    built: ['Search by location and budget', 'Rent and buy listings', 'Subscriptions paid through Razorpay', 'Apple and Google push notifications'],
    links: [
      site('https://propsearch.xyz/'),
      { label: 'App Store', url: 'https://apps.apple.com/in/app/propsearch-buy-rent-sell/id6761179070' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=propsearch.exaflair.com' },
    ],
  }),
  shipped('qox', {
    name: 'QOX',
    kind: 'Super-app',
    summary: 'Food, grocery, parcels and rides in one place, with live tracking.',
    service: 'Multi-service delivery super-app',
    platforms: 'Customer, rider and admin apps',
    stack: 'Expo, Supabase, Express, Next.js, Google Maps',
    timeline: '12 to 16 weeks',
    built: ['Food, grocery, parcel and ride flows', 'Live tracking and busy-area hotspots', 'In-app chat', 'Push notifications'],
    links: [site('https://qoxtransit.in/'), { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.qoxtransit.customer' }],
  }),
  shipped('setuk', {
    name: 'Setuk',
    kind: 'Web · 3D',
    summary: 'A political ERP, told on scroll inside a Lok Sabha chamber built in Three.js.',
    service: 'Scroll-driven 3D website',
    platforms: 'Web, desktop and phone',
    stack: 'Three.js, Next.js, WebGL',
    timeline: '2 to 3 weeks',
    built: ['A chamber modelled and rendered live', 'A story told as the page scrolls', 'English and Hindi', 'Light and dark themes'],
    links: [site('https://setuk-psi.vercel.app')],
  }),
  shipped('elections', {
    name: 'Elections of India',
    kind: 'Web · data',
    summary: 'Lok Sabha and Vidhan Sabha results since 1951, seat by seat.',
    service: 'Searchable data archive',
    platforms: 'Web',
    stack: 'JavaScript, data visualisation, full stack',
    timeline: '4 to 6 weeks',
    built: ['Every result, searchable by seat and candidate', 'Seat-dot charts', 'Winner timelines for each state'],
    links: [site('https://electionsofindia.org')],
  }),
  shipped('cartlyst', {
    name: 'Cartlyst',
    kind: 'Commerce',
    summary: 'A sportswear store synced across web and mobile, with Stripe checkout.',
    service: 'Online store on web and mobile',
    platforms: 'Web, Android, iOS',
    stack: 'Next.js, React Native, Stripe, Supabase',
    timeline: '8 to 12 weeks',
    built: ['One catalogue, price list and stock across devices', 'Stripe checkout', 'Apple and Google sign-in'],
    links: [
      site('https://cartlyst.xyz'),
      { label: 'App Store', url: 'https://apps.apple.com/in/app/cartlyst/id6761368436' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.exaflair.cartlyst' },
    ],
  }),
  shipped('inferpods', {
    name: 'inferpods',
    kind: 'Web · 3D',
    summary: 'A product site for compute boxes with a 3D server-room hero.',
    service: '3D product website',
    platforms: 'Web',
    stack: 'Three.js, React, Next.js',
    timeline: '2 to 3 weeks',
    built: ['A 3D server-room opening', 'One product that stays with you as you scroll', 'A switch that pauses all motion'],
    links: [site('https://pods.inferapps.com')],
  }),
  shipped('voiceindia', {
    name: 'Voice India',
    kind: 'Web · WebGL',
    summary: 'AI collections for banks, told by a particle sphere that breaks and re-forms.',
    service: 'Story-led landing page',
    platforms: 'Web',
    stack: 'GSAP, WebGL2, Astro, Lenis',
    timeline: '2 to 3 weeks',
    built: ['13 sections that follow one borrower', 'A particle sphere that breaks apart and re-forms', 'Scroll-driven motion throughout'],
    links: [site('https://voiceindia.si')],
  }),
  shipped('clawkind', {
    name: 'ClawKind',
    kind: 'Mobile + web',
    summary: 'A marketplace that connects pet owners with trusted care providers.',
    service: 'Two-sided service marketplace',
    platforms: 'Web, Android, iOS',
    stack: 'Next.js, React Native, Supabase, Razorpay',
    timeline: '10 to 12 weeks',
    built: ['Customer, provider and admin flows', 'Slot booking with Razorpay payments', 'In-app support tickets'],
    links: [
      { label: 'App Store', url: 'https://apps.apple.com/in/app/clawkind/id6812526062' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.exaflair.clawkind' },
    ],
  }),
  shipped('chainhound', {
    name: 'ChainHound',
    kind: 'AI · Web3',
    summary: 'Paste a wallet address and follow where the funds came from and went.',
    service: 'AI investigation dashboard',
    platforms: 'Web and API',
    stack: 'Next.js, OpenRouter, ENS',
    timeline: '3 to 5 weeks',
    built: ['Wallet analysis and fund tracing', 'AI risk scoring on live chain data', 'Readable ENS names for addresses', 'An API other agents can call'],
    links: [site('https://chain-hound-nu.vercel.app/')],
  }),
  shipped('agentrail', {
    name: 'AgentRail',
    kind: 'Web3 · AI agents',
    summary: 'Spending rules for AI agents, enforced on chain before anything runs.',
    service: 'On-chain permissions for AI agents',
    platforms: 'Web',
    stack: 'Rust, Pinocchio, Solana, ENS',
    timeline: '4 to 6 weeks',
    built: ['Mandates with allowed programs, limits and expiry', 'A check that blocks anything unauthorised first', 'A public record of refusals'],
    links: [site('https://agentrail-delta.vercel.app/')],
  }),
  shipped('voiceindiaai', {
    name: 'Voice India Agents',
    kind: 'Web · product site',
    summary: 'AI voice agents for banks and insurers, in 22 Indian languages.',
    service: 'B2B product website',
    platforms: 'Web',
    stack: 'Responsive front end',
    timeline: '2 to 3 weeks',
    built: ['A landing page built around the calls', 'Industry and use-case pages', 'Demo requests'],
    links: [site('https://www.voiceindia.ai/')],
  }),
  shipped('drewroberts', {
    name: 'Drew Roberts',
    kind: 'Web · motion',
    summary: 'A portfolio whose hero is a bench of objects you can grab and throw.',
    service: 'Interactive portfolio site',
    platforms: 'Web, desktop and phone',
    stack: 'GSAP, JavaScript',
    timeline: '1 to 2 weeks',
    built: ['Draggable, throwable objects', 'Type that moves with the scroll', 'Section reveals'],
    links: [site('https://drew-roberts.vercel.app')],
  }),
]
