import { tr } from '@/lib/i18n'
import { Tile } from '@/demo/tiles'

/** Your name and logo. The menu, sign-in screens and settings all read them from here. */
export const brand = { name: 'Metadata' }

/** The round button at the bottom of the page where people pick their own colours. Turn it off to keep one look for everyone. */
export const themeButton: boolean = true

/** The MyDigital ID button on the sign-in page. It needs your own agreement and server before it works. */
export const digitalId: boolean = true

/** Sign people out after this many quiet minutes, with a warning a minute before. 0 never does. Government and finance systems often use 15 or 30. */
export const signOutAfter: number = 0

/** The person signed in. Swap this for whoever your server says it is. The role is one from src/access.ts. */
export const me = { name: 'Aisyah Rahman', email: 'aisyah@metadata.example', role: 'owner' }

/** The companies or teams this person can work in. With only one, the switch in the menu is hidden. */
export const companies: { id: string; name: string; about?: string }[] = [
  { id: 'ipoh', name: tr('Metadata Ipoh'), about: tr('Workshop and head office') },
  { id: 'kuala-lumpur', name: 'Metadata Kuala Lumpur', about: tr('Showroom') },
  { id: 'port-klang', name: 'Metadata Port Klang', about: tr('Warehouse') },
]

/** The logo, at any size. Put your own picture or SVG here. */
export const Mark = ({ size = 26 }: { size?: number }) => <Tile id="kinta" size={size} className="shrink-0 rounded-md" />
