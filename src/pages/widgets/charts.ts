import { BusyTimes } from '@/widgets/busy-times'
import { OrdersByCountry } from '@/widgets/orders-by-country'
import { RegionsMap } from '@/widgets/regions-map'
import { StockRing } from '@/widgets/stock-ring'
import { TwoYears } from '@/widgets/two-years'
import { VisitorsMap } from '@/widgets/visitors-map'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: TwoYears, file: 'two-years', name: 'This year and last', note: 'For comparing the same months across two years.', span: 8 },
  { Show: StockRing, file: 'stock-ring', name: 'Stock value', note: 'For parts of a whole, up to about six. With more, use bars.', span: 4 },
  { Show: VisitorsMap, file: 'visitors-map', name: 'Visitors by country', note: 'For where people are right now. Larger dots mean more people.', span: 7 },
  { Show: OrdersByCountry, file: 'orders-by-country', name: 'Orders by country', note: 'Easier to compare than a map. Press a row to pick it out.', span: 5 },
  { Show: RegionsMap, file: 'regions-map', name: 'Sales by region', note: 'When neighbouring countries belong together.', span: 7 },
  { Show: BusyTimes, file: 'busy-times', name: 'Busy times', note: 'For finding a pattern across the week.', span: 5 },
]
