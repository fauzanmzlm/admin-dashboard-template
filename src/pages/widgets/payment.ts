import { CardForm } from '@/widgets/card-form'
import { CardPreview } from '@/widgets/card-preview'
import type { Widget } from './list'

export const widgets: Widget[] = [
  { Show: CardPreview, file: 'card-preview', name: 'Card form with preview', note: 'The card turns over for the security code. Use it where there is room.', span: 6 },
  { Show: CardForm, file: 'card-form', name: 'Short card form', note: 'For a checkout, where people want to finish.', span: 6 },
]
