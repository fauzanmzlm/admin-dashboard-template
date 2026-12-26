/** Your name and logo. The menu, sign-in screens and settings all read them from here. */
export const brand = { name: 'Your app' }

/** The round button at the bottom of the page where people pick their own colours. Turn it on to offer it. */
export const themeButton: boolean = false

/** The MyDigital ID button on the sign-in page. It needs your own agreement and server before it works. */
export const digitalId: boolean = false

/** Sign people out after this many quiet minutes, with a warning a minute before. 0 never does. */
export const signOutAfter: number = 30

/** The person signed in. Swap this for whoever your server says it is. The role is one from src/access.ts. */
export const me = { name: 'Sam Rivera', email: 'sam@example.com', role: 'owner' }

/** The companies or teams this person can work in. With only one, the switch in the menu is hidden. */
export const companies: { id: string; name: string; about?: string }[] = [
  { id: 'one', name: 'First company', about: 'Change these in brand.tsx' },
  { id: 'two', name: 'Second company', about: 'Or keep one to hide the switch' },
]

/** The logo, at any size. Put your own picture or SVG here. */
export const Mark = ({ size = 26 }: { size?: number }) => (
  <svg aria-hidden viewBox="0 0 26 26" width={size} height={size} className="shrink-0">
    <rect width="26" height="26" rx="6" className="fill-act" />
    <path d="M8 8h10v4h-6v6H8z" className="fill-on-act" />
  </svg>
)
