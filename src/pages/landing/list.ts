import { tr } from '@/lib/i18n'

export type LandingSlug = 'company' | 'shop' | 'app'
export const landingPages: { slug: LandingSlug; name: string }[] = [
  { slug: 'company', name: tr('A company') },
  { slug: 'shop', name: tr('An online shop') },
  { slug: 'app', name: tr('An app') },
]
