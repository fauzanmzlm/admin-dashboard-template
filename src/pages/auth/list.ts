import { tr } from '@/lib/i18n'

/** Every screen for getting in. Each comes beside a picture, or centred on its own. */
export const authScreens = [
  { slug: 'sign-in', name: tr('Sign in') },
  { slug: 'sign-up', name: tr('Sign up') },
  { slug: 'forgot-password', name: tr('Forgot password') },
  { slug: 'check-email', name: tr('Check your email') },
  { slug: 'reset-password', name: tr('New password') },
  { slug: 'code', name: tr('One-time code') },
  { slug: 'two-step', name: tr('Set up two steps') },
  { slug: 'locked', name: tr('Locked') },
  { slug: 'invite', name: tr('Accept an invite') },
  { slug: 'signed-out', name: tr('Signed out') },
] as const
export type AuthSlug = (typeof authScreens)[number]['slug']
