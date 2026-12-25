import { AddressBookIcon, BellIcon, CreditCardIcon, LifebuoyIcon, UserGearIcon, BookOpenIcon, BrowsersIcon, CalendarBlankIcon, ChartBarIcon, ChatCircleIcon, CursorClickIcon, EnvelopeSimpleIcon, ExamIcon, FileTextIcon, FolderIcon, GearSixIcon, type Icon, InvoiceIcon, KanbanIcon, LightbulbIcon, LockKeyIcon, MegaphoneSimpleIcon, MapTrifoldIcon, MagicWandIcon, PackageIcon, PaintBrushIcon, PuzzlePieceIcon, ReceiptIcon, SmileyIcon, SquaresFourIcon, TableIcon, TextboxIcon, TreeStructureIcon, UsersThreeIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type Section, sections } from '@/pages/docs/list'
import { authScreens } from '@/pages/auth/list'
import { guidePages } from '@/pages/guide/list'
import { landingPages } from '@/pages/landing/list'
import { settingsPages } from '@/pages/settings/list'
import { widgetPages } from '@/pages/widgets/list'
import type { AccountLink, NavGroup, NavItem } from './nav-match'

const docs = (section: Section, icon: Icon): NavItem => {
  const { name, path, entries } = sections[section]
  const children = [...Map.groupBy(entries, (e) => e.group)].flatMap(([group, all]): NavItem[] => {
    const pages = all.map((e) => ({ label: e.name, to: `/${path}/${e.slug}` }))
    return group ? [{ label: group, children: pages }] : pages
  })
  return { label: name, icon, children }
}

/** The whole menu. Nest `children` as deep as you need. */
export const nav: NavGroup[] = [
  {
    items: [
      { label: 'Dashboards', icon: SquaresFourIcon, children: [{ label: 'Production', to: '/' }, { label: 'Sales', to: '/sales' }, { label: 'Finance', to: '/finance' }] },
    ],
  },
  {
    label: 'Shop',
    items: [
      { label: 'Orders', icon: ReceiptIcon, to: '/orders' },
      { label: 'Invoices', icon: InvoiceIcon, to: '/invoices' },
      { label: 'Products', icon: PackageIcon, to: '/products' },
      { label: 'Customers', icon: UsersThreeIcon, to: '/customers' },
    ],
  },
  {
    label: 'Apps',
    items: [
      { label: 'Assistant', icon: LightbulbIcon, children: [{ label: 'Ask', to: '/assistant' }, { label: 'Use and cost', to: '/assistant/use' }] },
      { label: 'Projects', icon: KanbanIcon, to: '/projects' },
      { label: 'Chat', icon: ChatCircleIcon, to: '/chat' },
      { label: 'Mail', icon: EnvelopeSimpleIcon, to: '/mail' },
      { label: 'Calendar', icon: CalendarBlankIcon, to: '/calendar' },
      { label: 'Files', icon: FolderIcon, to: '/files' },
      { label: 'Documents', icon: FileTextIcon, to: '/documents' },
      { label: 'Exams', icon: ExamIcon, children: [{ label: 'My exams', to: '/exams/mine' }, { label: 'Manage exams', to: '/exams/manage' }, { label: 'Question bank', to: '/exams/questions' }] },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Notifications', icon: BellIcon, to: '/notifications' },
      { label: 'Team', icon: AddressBookIcon, children: [{ label: 'People', to: '/team' }, { label: 'Roles', to: '/team/roles' }] },
      { label: 'Settings', icon: GearSixIcon, children: settingsPages.map((s) => ({ label: s.name, to: `/settings/${s.slug}` })) },
    ],
  },
  {
    label: 'Building blocks',
    items: [
      { label: 'Guide', icon: BookOpenIcon, children: guidePages.map((p) => ({ label: p.name, to: `/guide/${p.slug}` })) },
      { label: 'Theme maker', icon: PaintBrushIcon, to: '/theme' },
      docs('base', CursorClickIcon),
      docs('advanced', MagicWandIcon),
      { label: 'Widgets', icon: PuzzlePieceIcon, children: widgetPages.map((p) => ({ label: p.name, to: `/widgets/${p.slug}` })) },
      docs('forms', TextboxIcon),
      docs('tables', TableIcon),
      docs('charts', ChartBarIcon),
      docs('maps', MapTrifoldIcon),
      { label: 'Icons', icon: SmileyIcon, to: '/icons' },
      {
        label: 'Multi level',
        icon: TreeStructureIcon,
        children: [
          { label: 'Second level', to: '/levels/second' },
          {
            label: 'Go deeper',
            children: [
              { label: 'Third level', to: '/levels/third' },
              { label: 'Deeper still', children: [{ label: 'Fourth level', to: '/levels/fourth' }] },
            ],
          },
        ],
      },
    ],
  },
  {
    label: 'Pages',
    items: [
      { label: 'Landing pages', icon: MegaphoneSimpleIcon, children: landingPages.map((p) => ({ label: p.name, to: `/landing/${p.slug}` })) },
      {
        label: 'Authentication',
        icon: LockKeyIcon,
        children: [
          { label: 'Beside tiles', children: authScreens.map((s) => ({ label: s.name, to: `/${s.slug}` })) },
          { label: 'Centred', children: authScreens.map((s) => ({ label: `${s.name}, centred`, to: `/${s.slug}/centred` })) },
        ],
      },
      {
        label: 'Ready pages',
        icon: BrowsersIcon,
        children: [
          { label: 'Profile', to: '/profile' }, { label: 'Activity', to: '/activity' }, { label: 'Set up', to: '/onboarding' }, { label: 'Pricing', to: '/pricing' },
          { label: 'Invoice', to: '/invoice' }, { label: 'Help', to: '/help' }, { label: 'Blank page', to: '/blank' },
        ],
      },
      {
        label: 'Messages',
        icon: WarningCircleIcon,
        children: [
          { label: 'Not found', to: '/404' }, { label: 'No access', to: '/403' }, { label: 'Server error', to: '/500' }, { label: 'Maintenance', to: '/maintenance' }, { label: 'Coming soon', to: '/coming-soon' },
        ],
      },
    ],
  },
]

/** The account menu, behind the picture at the top. Links that a role can't open are left out. */
export const account: { profile: string; mine: AccountLink[]; help: AccountLink[] } = {
  profile: '/profile',
  mine: [
    { label: 'Account settings', icon: UserGearIcon, to: '/settings/you' },
    { label: 'Notification settings', icon: BellIcon, to: '/settings/notifications' },
    { label: 'Billing', icon: CreditCardIcon, to: '/settings/billing' },
  ],
  help: [{ label: 'Help', icon: LifebuoyIcon, to: '/help' }],
}
