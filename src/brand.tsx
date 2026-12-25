import { here, tr } from '@/lib/i18n'
import { Tile } from '@/demo/tiles'

/** Your name and logo. The menu, sign-in screens and settings all read them from here. */
export const brand = { name: 'Metadata' }

/** The round button at the bottom of the page where people pick their own colours. Turn it off to keep one look for everyone. */
export const themeButton: boolean = true

/**
 * The banner at the top and the footer that a Malaysian government site needs. Turn it on only for a real one:
 * the banner tells people that they can trust the page. It can be tried from Settings, and then says "Example".
 */
export const official = {
  on: false as boolean,
  words: tr('Official website of the Government of Malaysia'),
  ending: '.gov.my',
  owner: tr('Name of your ministry or agency'),
  address: tr('Street, postcode and city'),
  updated: tr('24 December 2026'),
  links: [
    { name: tr('Privacy'), to: '/help' },
    { name: tr('Security'), to: '/help' },
    { name: tr('Accessibility'), to: '/help' },
    { name: tr('Contact us'), to: '/help' },
  ],
}

/** The MyDigital ID button on the sign-in page. It needs your own agreement and server before it works. */
export const digitalId: boolean = here.country === 'MY'

/** The person signed in. Swap this for whoever your server says it is. The role is one from src/access.ts. */
export const me = { name: tr('Inês Matos'), email: tr('ines@metadata.example'), role: 'owner' }

/** The companies or teams this person can work in. With only one, the switch in the menu is hidden. */
export const companies: { id: string; name: string; about?: string }[] = [
  { id: 'porto', name: tr('Metadata Porto'), about: tr('Workshop and head office') },
  { id: 'lisbon', name: tr('Metadata Lisbon'), about: tr('Showroom') },
  { id: 'rotterdam', name: tr('Metadata Rotterdam'), about: tr('Warehouse') },
]

/** The logo, at any size. Put your own picture or SVG here. */
export const Mark = ({ size = 26 }: { size?: number }) => <Tile id="alfama" size={size} className="shrink-0 rounded-md" />
