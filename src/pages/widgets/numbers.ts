import { tr } from '@/lib/i18n'
import { FigureCards } from '@/widgets/figure-cards'
import { FigureCompare } from '@/widgets/figure-compare'
import { FigureLinks } from '@/widgets/figure-links'
import { FigureStrip } from '@/widgets/figure-strip'
import { FigureTiles } from '@/widgets/figure-tiles'
import { FigureTrends } from '@/widgets/figure-trends'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: FigureCards, file: 'figure-cards', name: tr('Summary cards'), note: tr('For the top of a dashboard. Four are enough, and each takes its own pastel.'), span: 12 },
  { Show: FigureLinks, file: 'figure-links', name: tr('Figures with a link'), note: tr('For the few numbers people act on. Each one leads to the list behind it.'), span: 12 },
  { Show: FigureStrip, file: 'figure-strip', name: tr('Figure strip'), note: tr('For numbers people glance at. It takes less room than cards.'), span: 12 },
  { Show: FigureTrends, file: 'figure-trends', name: tr('Figures with a trend'), note: tr('When the direction matters more than the exact number.'), span: 12 },
  { Show: FigureCompare, file: 'figure-compare', name: tr('Two months side by side'), note: tr('When people ask how this month compares, and both numbers matter.'), span: 12 },
  { Show: FigureTiles, file: 'figure-tiles', name: tr('Figures with a picture'), note: tr('For products people know by sight.'), span: 12 },
]
