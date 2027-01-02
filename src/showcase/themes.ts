/**
 * Each project's paint, taken from its own interface. The first fifteen are as
 * the source portfolio has them; the rest were sampled from their screens.
 */
export const THEMES: Record<string, string> = {
  loomstay: '#e25171',
  qox: '#4b9468',
  viper: '#684bb0',
  agentrail: '#37d996',
  securetrade: '#6f7aca',
  upscoverflow: '#85d7a0',
  datarume: '#3a3e43',
  chainhound: '#c25a2f',
  propsearch: '#bb1631',
  cartlyst: '#3fcbcd',
  aschat: '#c61666',
  eava: '#8d99b7',
  legendsofhearts: '#c65493',
  clawkind: '#543eca',
  clearenergy: '#5aa7d8',
  setuk: '#896039',
  elections: '#ca7f27',
  inferpods: '#b9f05b',
  voiceindia: '#fb6c1a',
  voiceindiaai: '#df6824',
  drewroberts: '#96cc37',
}

/** The theme a card takes: that of its screen. Only Clear Energy has none to show yet. */
export function themeId(image: string | undefined): string {
  return image?.match(/\/([a-z]+)\.webp$/)?.[1] ?? 'clearenergy'
}
