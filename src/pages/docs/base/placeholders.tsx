import { useState } from 'react'
import { Tile } from '@/demo/tiles'
import { Button } from '@/ui/button'
import { Card } from '@/ui/card'
import { Media } from '@/ui/media'
import { Bone, BoneText, Loading } from '@/ui/skeleton'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use placeholders when you know the shape of what is coming and it takes more than about a third of a second. Match the real sizes, so nothing jumps. For a button that is working, use its busy state.',
  examples: [
    { show: 'CardSwap', title: 'Card', note: 'Switch between the two. Nothing moves, because the shapes match.' },
    { show: 'Comment', title: 'Media object' },
    { show: 'Rows', title: 'Table', wide: true },
    { show: 'ChartShape', title: 'Chart', wide: true },
    { show: 'Paragraph', title: 'Text' },
  ],
  options: [
    ['Loading what', 'What is loading, for screen readers. Wrap all the shapes in it once.'],
    ['Bone className', 'The size and corners of one shape.'],
    ['BoneText lines', 'How many lines of text to stand in for.', '3'],
  ],
}

export function CardSwap() {
  const [ready, setReady] = useState(false)
  return (
    <div className="grid w-full max-w-60 justify-items-center gap-4">
      {ready ? (
        <Card className="w-full" media={<Tile id="telaga" className="block w-full" />}>
          <h3 className="leading-5 font-[560]">Telaga ring</h3>
          <p className="mt-1 leading-5 text-ink-2">RM6.40 each</p>
        </Card>
      ) : (
        <Loading what="tile">
          <Card media={<Bone className="aspect-square rounded-none" />}>
            <Bone className="my-0.5 h-4 w-3/5" />
            <Bone className="mt-2 mb-0.5 h-4 w-2/5" />
          </Card>
        </Loading>
      )}
      <Button look="secondary" size="small" onClick={() => setReady(!ready)}>{ready ? 'Show placeholder' : 'Show loaded'}</Button>
    </div>
  )
}

export function Comment() {
  return (
    <Loading what="comment" className="max-w-md">
      <Media art={<Bone className="size-9 rounded-full" />} title={<Bone className="my-1 h-3.5 w-28" />}>
        <div className="mt-2"><BoneText lines={2} /></div>
      </Media>
    </Loading>
  )
}

export function Rows() {
  return (
    <Loading what="orders" className="divide-y divide-line">
      {['w-40', 'w-28', 'w-36', 'w-24'].map((width) => (
        <div key={width} className="flex items-center gap-3 py-3">
          <Bone className="size-8" />
          <Bone className={`h-3.5 ${width}`} />
          <Bone className="ms-auto h-3.5 w-14" />
          <Bone className="h-3.5 w-20 max-sm:hidden" />
        </div>
      ))}
    </Loading>
  )
}

export function ChartShape() {
  return (
    <Loading what="chart" className="flex h-44 items-end gap-2 border-b border-line sm:gap-4">
      {['h-1/2', 'h-3/5', 'h-2/5', 'h-3/4', 'h-3/5', 'h-4/5', 'h-2/3', 'h-full'].map((height, i) => <Bone key={i} className={`flex-1 rounded-b-none ${height}`} />)}
    </Loading>
  )
}

export function Paragraph() {
  return (
    <Loading what="description" className="max-w-md">
      <BoneText lines={4} />
    </Loading>
  )
}
