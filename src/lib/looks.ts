import type { Theme } from './theme'

const usual = { greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' } as const

/** Ready themes to start from. The first three and Ink are also in the theme button. */
export const looks = {
  softBlue: { brand: '#2848c2', mood: 'soft', ...usual },
  softGreen: { brand: '#1f6b5c', mood: 'soft', ...usual },
  softPurple: { brand: '#5c4a9e', mood: 'soft', ...usual },
  ink: { brand: '#18202f', mood: 'quiet', ...usual },
  cobalt: { brand: '#1f3fb5', mood: 'quiet', greys: 'cool', font: 'geist', corners: 'small', spacing: 'normal' },
  moss: { brand: '#2f6b4a', mood: 'quiet', greys: 'warm', font: 'figtree', corners: 'round', spacing: 'roomy' },
  brick: { brand: '#a5402a', mood: 'quiet', greys: 'warm', font: 'serif', corners: 'small', spacing: 'normal' },
  plum: { brand: '#74326a', mood: 'quiet', greys: 'plain', font: 'instrument', corners: 'round', spacing: 'normal' },
  marigold: { brand: '#f0b429', mood: 'quiet', greys: 'plain', font: 'hanken', corners: 'square', spacing: 'tight' },
} satisfies Record<string, Theme>

export const sameLook = (a: Theme, b: Theme) => (Object.keys(a) as (keyof Theme)[]).every((k) => a[k] === b[k])
