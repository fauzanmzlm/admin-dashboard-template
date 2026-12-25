import type { ComponentType } from 'react'
import { tr } from '@/lib/i18n'

export const widgetPages = [
  { slug: 'numbers', name: tr('Numbers'), intro: tr('Figures that say what changed, for the top of a dashboard.') },
  { slug: 'activity', name: tr('Activity'), intro: tr('What is happening, what comes next, and who is on it.') },
  { slug: 'charts', name: tr('Charts and maps'), intro: tr('Charts that answer one question each. Point at any part to see its number.') },
  { slug: 'shop', name: tr('Shop'), intro: tr('Browse, choose and pay.') },
  { slug: 'payment', name: tr('Payment'), intro: tr('Two card forms that check what is typed. They are demos: nothing is sent or saved.') },
] as const

export type Widget = {
  Show: ComponentType
  /** The file in src/widgets, without its ending. */
  file: string
  name: string
  /** When to use it. */
  note: string
  /** Columns out of 12 on wide screens. */
  span: 12 | 8 | 7 | 6 | 5 | 4
}
