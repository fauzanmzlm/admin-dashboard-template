import { ClockCounterClockwiseIcon, PrinterIcon, StampIcon, AddressBookIcon, BellIcon, CreditCardIcon, LifebuoyIcon, UserGearIcon, BookOpenIcon, BrowsersIcon, CalendarBlankIcon, ChartBarIcon, ChatCircleIcon, CursorClickIcon, EnvelopeSimpleIcon, ExamIcon, FileTextIcon, FlaskIcon, FolderIcon, GearSixIcon, type Icon, InvoiceIcon, KanbanIcon, LightbulbIcon, LockKeyIcon, MegaphoneSimpleIcon, MapTrifoldIcon, MagicWandIcon, PackageIcon, PaintBrushIcon, PuzzlePieceIcon, ReceiptIcon, SmileyIcon, SquaresFourIcon, TableIcon, TextboxIcon, TreeStructureIcon, UsersThreeIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { tr } from '@/lib/i18n'
import { type Section, sections } from '@/pages/docs/list'
import { authScreens } from '@/pages/auth/list'
import { experiments } from '@/pages/experiment/list'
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
      { label: tr('Dashboards'), icon: SquaresFourIcon, children: [{ label: tr('Production'), to: '/' }, { label: tr('Sales'), to: '/sales' }, { label: tr('Finance'), to: '/finance' }] },
    ],
  },
  {
    label: tr('Shop'),
    items: [
      { label: tr('Orders'), icon: ReceiptIcon, to: '/orders' },
      { label: tr('Invoices'), icon: InvoiceIcon, to: '/invoices' },
      { label: tr('Products'), icon: PackageIcon, to: '/products' },
      { label: tr('Customers'), icon: UsersThreeIcon, to: '/customers' },
    ],
  },
  {
    label: tr('Apps'),
    items: [
      { label: tr('Experiment'), icon: FlaskIcon, children: experiments.map((e) => ({ label: tr(e.name), to: `/experiment/${e.slug}` })) },
      { label: tr('Assistant'), icon: LightbulbIcon, children: [{ label: tr('Ask'), to: '/assistant' }, { label: tr('Use and cost'), to: '/assistant/use' }] },
      { label: tr('Projects'), icon: KanbanIcon, to: '/projects' },
      { label: tr('Chat'), icon: ChatCircleIcon, to: '/chat' },
      { label: tr('Mail'), icon: EnvelopeSimpleIcon, to: '/mail' },
      { label: tr('Calendar'), icon: CalendarBlankIcon, to: '/calendar' },
      { label: tr('Files'), icon: FolderIcon, to: '/files' },
      { label: tr('Documents'), icon: FileTextIcon, to: '/documents' },
      { label: tr('Applications'), icon: StampIcon, to: '/applications' },
      { label: tr('Reports'), icon: PrinterIcon, to: '/reports' },
      { label: tr('Exams'), icon: ExamIcon, children: [{ label: tr('My exams'), to: '/exams/mine' }, { label: tr('Manage exams'), to: '/exams/manage' }, { label: tr('Question bank'), to: '/exams/questions' }] },
    ],
  },
  {
    label: tr('Account'),
    items: [
      { label: tr('Notifications'), icon: BellIcon, to: '/notifications' },
      { label: tr('Team'), icon: AddressBookIcon, children: [{ label: tr('People'), to: '/team' }, { label: tr('Roles'), to: '/team/roles' }] },
      { label: tr('Audit log'), icon: ClockCounterClockwiseIcon, to: '/audit' },
      { label: tr('Settings'), icon: GearSixIcon, children: settingsPages.map((s) => ({ label: s.name, to: `/settings/${s.slug}` })) },
    ],
  },
  {
    label: tr('Building blocks'),
    items: [
      { label: tr('Guide'), icon: BookOpenIcon, children: guidePages.map((p) => ({ label: p.name, to: `/guide/${p.slug}` })) },
      { label: tr('Theme maker'), icon: PaintBrushIcon, to: '/theme' },
      docs('base', CursorClickIcon),
      docs('advanced', MagicWandIcon),
      { label: tr('Widgets'), icon: PuzzlePieceIcon, children: widgetPages.map((p) => ({ label: p.name, to: `/widgets/${p.slug}` })) },
      docs('forms', TextboxIcon),
      docs('tables', TableIcon),
      docs('charts', ChartBarIcon),
      docs('maps', MapTrifoldIcon),
      { label: tr('Icons'), icon: SmileyIcon, to: '/icons' },
      {
        label: tr('Multi level'),
        icon: TreeStructureIcon,
        children: [
          { label: tr('Second level'), to: '/levels/second' },
          {
            label: tr('Go deeper'),
            children: [
              { label: tr('Third level'), to: '/levels/third' },
              { label: tr('Deeper still'), children: [{ label: tr('Fourth level'), to: '/levels/fourth' }] },
            ],
          },
        ],
      },
    ],
  },
  {
    label: tr('Pages'),
    items: [
      { label: tr('Landing pages'), icon: MegaphoneSimpleIcon, children: landingPages.map((p) => ({ label: p.name, to: `/landing/${p.slug}` })) },
      {
        label: tr('Authentication'),
        icon: LockKeyIcon,
        children: [
          { label: tr('Beside tiles'), children: authScreens.map((s) => ({ label: s.name, to: `/${s.slug}` })) },
          { label: tr('Centred'), children: authScreens.map((s) => ({ label: tr('{name}, centred', { name: s.name }), to: `/${s.slug}/centred` })) },
        ],
      },
      {
        label: tr('Ready pages'),
        icon: BrowsersIcon,
        children: [
          { label: tr('Profile'), to: '/profile' }, { label: tr('Activity'), to: '/activity' }, { label: tr('Set up'), to: '/onboarding' }, { label: tr('Pricing'), to: '/pricing' },
          { label: tr('Invoice'), to: '/invoice' }, { label: tr('Help'), to: '/help' }, { label: tr('Blank page'), to: '/blank' },
        ],
      },
      {
        label: tr('Error pages'),
        icon: WarningCircleIcon,
        children: [
          { label: tr('All error pages'), to: '/errors' }, { label: tr('Not found'), to: '/404' }, { label: tr('No access'), to: '/403' }, { label: tr('Link expired'), to: '/410' }, { label: tr('Too many tries'), to: '/429' }, { label: tr('Server error'), to: '/500' }, { label: tr('No internet'), to: '/offline' }, { label: tr('A page that breaks'), to: '/breaks' }, { label: tr('Maintenance'), to: '/maintenance' }, { label: tr('Coming soon'), to: '/coming-soon' },
        ],
      },
    ],
  },
]

/** The account menu, behind the picture at the top. Links that a role can't open are left out. */
export const account: { profile: string; mine: AccountLink[]; help: AccountLink[] } = {
  profile: '/profile',
  mine: [
    { label: tr('Account settings'), icon: UserGearIcon, to: '/settings/you' },
    { label: tr('Notification settings'), icon: BellIcon, to: '/settings/notifications' },
    { label: tr('Billing'), icon: CreditCardIcon, to: '/settings/billing' },
  ],
  help: [{ label: tr('Help'), icon: LifebuoyIcon, to: '/help' }],
}
