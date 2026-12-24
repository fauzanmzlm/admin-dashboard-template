import { BrowsersIcon, CalendarBlankIcon, ChartBarIcon, ChatCircleIcon, CursorClickIcon, EnvelopeSimpleIcon, FolderIcon, GearSixIcon, type Icon, InvoiceIcon, LockKeyIcon, MegaphoneSimpleIcon, MapTrifoldIcon, MagicWandIcon, PackageIcon, PuzzlePieceIcon, ReceiptIcon, SmileyIcon, SquaresFourIcon, TableIcon, TextboxIcon, TreeStructureIcon, UsersThreeIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type Section, sections } from '@/pages/docs/list'
import { authScreens } from '@/pages/auth/list'
import { landingPages } from '@/pages/landing/list'
import { settingsPages } from '@/pages/settings/list'
import { widgetPages } from '@/pages/widgets/list'

export type NavItem = { label: string; to?: string; icon?: Icon; count?: number; children?: NavItem[] }
export type NavGroup = { label?: string; items: NavItem[] }

const docs = (section: Section, icon: Icon): NavItem => {
  const { name, path, entries } = sections[section]
  return { label: name, icon, children: entries.map((e) => ({ label: e.name, to: `/${path}/${e.slug}` })) }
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
      { label: 'Chat', icon: ChatCircleIcon, to: '/chat' },
      { label: 'Mail', icon: EnvelopeSimpleIcon, to: '/mail' },
      { label: 'Calendar', icon: CalendarBlankIcon, to: '/calendar' },
      { label: 'Files', icon: FolderIcon, to: '/files' },
    ],
  },
  {
    label: 'Building blocks',
    items: [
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
      { label: 'Settings', icon: GearSixIcon, children: settingsPages.map((s) => ({ label: s.name, to: `/settings/${s.slug}` })) },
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

/** True on the page itself and on the pages below it, such as one customer. */
export const at = (to: string | undefined, path: string) => !!to && (to === path || (to !== '/' && path.startsWith(`${to}/`)))
export const holds = (item: NavItem, path: string): boolean => at(item.to, path) || !!item.children?.some((c) => holds(c, path))
