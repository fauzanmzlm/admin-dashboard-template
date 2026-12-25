import { tr } from '@/lib/i18n'
import { BestSellers } from '@/widgets/best-sellers'
import { PayWith } from '@/widgets/pay-with'
import { ProductPicker } from '@/widgets/product-picker'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: ProductPicker, file: 'product-picker', name: tr('Product picker'), note: tr('The picture and price follow every choice.'), span: 4 },
  { Show: BestSellers, file: 'best-sellers', name: tr('Best sellers'), note: tr('One at a time, by swipe or button. It never moves by itself.'), span: 4 },
  { Show: PayWith, file: 'pay-with', name: tr('Pay with'), note: tr('Says the total on the button, so there are no surprises.'), span: 4 },
]
