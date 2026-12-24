import { BestSellers } from '@/widgets/best-sellers'
import { PayWith } from '@/widgets/pay-with'
import { ProductPicker } from '@/widgets/product-picker'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: ProductPicker, file: 'product-picker', name: 'Product picker', note: 'The picture and price follow every choice.', span: 4 },
  { Show: BestSellers, file: 'best-sellers', name: 'Best sellers', note: 'One at a time, by swipe or button. It never moves by itself.', span: 4 },
  { Show: PayWith, file: 'pay-with', name: 'Pay with', note: 'Says the total on the button, so there are no surprises.', span: 4 },
]
