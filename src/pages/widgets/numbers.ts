import { FigureCompare } from '@/widgets/figure-compare'
import { FigureLinks } from '@/widgets/figure-links'
import { FigureStrip } from '@/widgets/figure-strip'
import { FigureTiles } from '@/widgets/figure-tiles'
import { FigureTrends } from '@/widgets/figure-trends'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: FigureLinks, file: 'figure-links', name: 'Figures with a link', note: 'For the few numbers people act on. Each one leads to the list behind it.', span: 12 },
  { Show: FigureStrip, file: 'figure-strip', name: 'Figure strip', note: 'For numbers people glance at. It takes less room than cards.', span: 12 },
  { Show: FigureTrends, file: 'figure-trends', name: 'Figures with a trend', note: 'When the direction matters more than the exact number.', span: 12 },
  { Show: FigureCompare, file: 'figure-compare', name: 'Two months side by side', note: 'When people ask how this month compares, and both numbers matter.', span: 12 },
  { Show: FigureTiles, file: 'figure-tiles', name: 'Figures with a picture', note: 'For products people know by sight.', span: 12 },
]
