/** Every screen for getting in. Each comes beside a tile wall, or centred on its own. */
export const authScreens = [
  { slug: 'sign-in', name: 'Sign in' },
  { slug: 'sign-up', name: 'Sign up' },
  { slug: 'forgot-password', name: 'Forgot password' },
  { slug: 'check-email', name: 'Check your email' },
  { slug: 'reset-password', name: 'New password' },
  { slug: 'code', name: 'One-time code' },
  { slug: 'two-step', name: 'Set up two steps' },
  { slug: 'locked', name: 'Locked' },
  { slug: 'invite', name: 'Accept an invite' },
  { slug: 'signed-out', name: 'Signed out' },
] as const
export type AuthSlug = (typeof authScreens)[number]['slug']
