import { AddressBookIcon, BellIcon, ClockCounterClockwiseIcon, CreditCardIcon, ShieldCheckIcon, GearSixIcon, HouseIcon, PaintBrushIcon, UsersThreeIcon } from '@phosphor-icons/react'
import { tr } from '@/lib/i18n'
import { settingsPages } from '@/pages/settings/list'
import type { AccountLink, NavGroup } from './nav-match'

/** The whole menu. Nest `children` as deep as you need, and give a group a `label` to name it. */
export const nav: NavGroup[] = [
  {
    items: [
      { label: tr('Home'), icon: HouseIcon, to: '/' },
      { label: tr('People'), icon: UsersThreeIcon, to: '/people' },
      { label: tr('Notifications'), icon: BellIcon, to: '/notifications' },
      { label: tr('Team'), icon: AddressBookIcon, children: [{ label: tr('Who can sign in'), to: '/team' }, { label: tr('Roles'), to: '/team/roles' }] },
      { label: tr('Audit log'), icon: ClockCounterClockwiseIcon, to: '/audit' },
      { label: tr('Settings'), icon: GearSixIcon, children: settingsPages.map((s) => ({ label: s.name, to: `/settings/${s.slug}` })) },
    ],
  },
  {
    label: tr('While you build'),
    items: [{ label: tr('Theme maker'), icon: PaintBrushIcon, to: '/theme' }],
  },
]

/** The account menu, behind the picture at the top. Links that a role can't open are left out. */
export const account: { profile: string; mine: AccountLink[]; help: AccountLink[] } = {
  profile: '/settings/you',
  mine: [
    { label: tr('Security'), icon: ShieldCheckIcon, to: '/settings/security' },
    { label: tr('Notification settings'), icon: BellIcon, to: '/settings/notifications' },
    { label: tr('Billing'), icon: CreditCardIcon, to: '/settings/billing' },
  ],
  help: [],
}
