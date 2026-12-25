import { AddressBookIcon, BellIcon, CreditCardIcon, ShieldCheckIcon, GearSixIcon, HouseIcon, PaintBrushIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { settingsPages } from '@/pages/settings/list'
import type { AccountLink, NavGroup } from './nav-match'

/** The whole menu. Nest `children` as deep as you need, and give a group a `label` to name it. */
export const nav: NavGroup[] = [
  {
    items: [
      { label: 'Home', icon: HouseIcon, to: '/' },
      { label: 'People', icon: UsersThreeIcon, to: '/people' },
      { label: 'Notifications', icon: BellIcon, to: '/notifications' },
      { label: 'Team', icon: AddressBookIcon, children: [{ label: 'Who can sign in', to: '/team' }, { label: 'Roles', to: '/team/roles' }] },
      { label: 'Settings', icon: GearSixIcon, children: settingsPages.map((s) => ({ label: s.name, to: `/settings/${s.slug}` })) },
    ],
  },
  {
    label: 'While you build',
    items: [{ label: 'Theme maker', icon: PaintBrushIcon, to: '/theme' }],
  },
]

/** The account menu, behind the picture at the top. Links that a role can't open are left out. */
export const account: { profile: string; mine: AccountLink[]; help: AccountLink[] } = {
  profile: '/settings/you',
  mine: [
    { label: 'Security', icon: ShieldCheckIcon, to: '/settings/security' },
    { label: 'Notification settings', icon: BellIcon, to: '/settings/notifications' },
    { label: 'Billing', icon: CreditCardIcon, to: '/settings/billing' },
  ],
  help: [],
}
