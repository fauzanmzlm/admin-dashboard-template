import { BrowsersIcon, ChartBarIcon, CursorClickIcon, type Icon, LockKeyIcon, MapTrifoldIcon, MagicWandIcon, PuzzlePieceIcon, ReceiptIcon, SmileyIcon, SquaresFourIcon, TableIcon, TextboxIcon, TreeStructureIcon } from '@phosphor-icons/react'
import { type Section, sections } from '@/pages/docs/list'
import { authScreens } from '@/pages/auth/list'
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
      { label: 'Dashboards', icon: SquaresFourIcon, children: [{ label: 'Production', to: '/' }] },
      { label: 'Orders', icon: ReceiptIcon, to: '/orders' },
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
      {
        label: 'Authentication',
        icon: LockKeyIcon,
        children: [
          { label: 'Beside tiles', children: authScreens.map((s) => ({ label: s.name, to: `/${s.slug}` })) },
          { label: 'Centred', children: authScreens.map((s) => ({ label: `${s.name}, centred`, to: `/${s.slug}/centred` })) },
        ],
      },
      { label: 'Not found', icon: BrowsersIcon, to: '/404' },
    ],
  },
]

export const holds = (item: NavItem, path: string): boolean => item.to === path || !!item.children?.some((c) => holds(c, path))
