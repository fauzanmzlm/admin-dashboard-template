import { Tile } from '@/demo/tiles'

/** Your name and logo. The menu, sign-in screens and settings all read them from here. */
export const brand = { name: 'Metadata' }

/** The person signed in. Swap this for whoever your server says it is. */
export const me = { name: 'Inês Matos', email: 'ines@metadata.example' }

/** The logo, at any size. Put your own picture or SVG here. */
export const Mark = ({ size = 26 }: { size?: number }) => <Tile id="alfama" size={size} className="shrink-0 rounded-md" />
