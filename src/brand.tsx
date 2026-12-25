import { Tile } from '@/demo/tiles'

/** Your name and logo. The menu, sign-in screens and settings all read them from here. */
export const brand = { name: 'Metadata' }

/** The person signed in. Swap this for whoever your server says it is. The role is one from src/access.ts. */
export const me = { name: 'Inês Matos', email: 'ines@metadata.example', role: 'owner' }

/** The companies or teams this person can work in. With only one, the switch in the menu is hidden. */
export const companies: { id: string; name: string; about?: string }[] = [
  { id: 'porto', name: 'Metadata Porto', about: 'Workshop and head office' },
  { id: 'lisbon', name: 'Metadata Lisbon', about: 'Showroom' },
  { id: 'rotterdam', name: 'Metadata Rotterdam', about: 'Warehouse' },
]

/** The logo, at any size. Put your own picture or SVG here. */
export const Mark = ({ size = 26 }: { size?: number }) => <Tile id="alfama" size={size} className="shrink-0 rounded-md" />
