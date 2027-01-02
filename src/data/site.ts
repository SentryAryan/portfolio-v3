/** Served from /public/models. When the file is missing the procedural Gada is used. */
export const GADA_MODEL_URL = '/models/gada.glb'
export const HANUMAN_MODEL_URL = '/models/hanuman.glb'
export const PARVAT_MODEL_URL = '/models/parvat.glb'

/** CC BY asks for this to be shown with the model. */
export const MODEL_CREDIT = {
  text: 'Hanuman Ji model: “Hanuman(Animated)” by NG Creations, CC BY 4.0, posed and simplified.',
  href: 'https://sketchfab.com/3d-models/hanumananimated-c5af66701ee940f69a6b68384a5ba725',
} as const
/** Self-hosted Draco decoder (copied from three's examples). */
export const DRACO_DECODER_PATH = '/draco/'

export const PROFILE = {
  name: 'Aryan Srivastava',
  role: 'Full Stack Engineer',
  tagline: 'Taking AI-built apps from demo to lakhs of users.',
} as const

/**
 * `masked` shows 87••••••04 until the visitor clicks, `public` shows it outright,
 * `hidden` removes the card. Masking deters casual scraping only: the number is
 * still in the shipped JavaScript and in this repository.
 */
export type PhoneVisibility = 'masked' | 'public' | 'hidden'
export const PHONE_VISIBILITY: PhoneVisibility = 'masked'

export const LINKS = {
  github: 'https://github.com/SentryAryan',
  email: 'aryansri20011967@gmail.com',
  phone: '8707392404',
  linkedin: 'https://www.linkedin.com/in/aryan-srivastava-261974208/',
  upwork: 'https://www.upwork.com/freelancers/~018209f4ac9e8c8803',
  /** The same work in another design, served from this site. */
  otherTaste: '/another-taste/',
}
