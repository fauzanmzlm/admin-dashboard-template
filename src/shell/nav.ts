import { BrowsersIcon, CursorClickIcon, type Icon, LockKeyIcon, PuzzlePieceIcon, ReceiptIcon, SquaresFourIcon, TextboxIcon, TreeStructureIcon } from '@phosphor-icons/react'
import { base, forms } from '@/pages/docs/list'
import { widgetPages } from '@/pages/widgets/list'

export type NavItem = { label: string; to?: string; icon?: Icon; count?: number; children?: NavItem[] }
export type NavGroup = { label?: string; items: NavItem[] }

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
      { label: 'Base UI', icon: CursorClickIcon, children: base.map((c) => ({ label: c.name, to: `/ui/${c.slug}` })) },
      { label: 'Widgets', icon: PuzzlePieceIcon, children: widgetPages.map((p) => ({ label: p.name, to: `/widgets/${p.slug}` })) },
      { label: 'Forms', icon: TextboxIcon, children: forms.map((c) => ({ label: c.name, to: `/forms/${c.slug}` })) },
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
          { label: 'Sign in, split', to: '/sign-in' },
          { label: 'Sign in, centred', to: '/sign-in/centred' },
        ],
      },
      { label: 'Not found', icon: BrowsersIcon, to: '/404' },
    ],
  },
]

export const holds = (item: NavItem, path: string): boolean => item.to === path || !!item.children?.some((c) => holds(c, path))
