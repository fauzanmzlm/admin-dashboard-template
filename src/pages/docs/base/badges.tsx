import { BellIcon, TagIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { statuses } from '@/demo/data'
import { StatusMark } from '@/demo/status'
import { Badge, Count } from '@/ui/badge'
import { Button } from '@/ui/button'
import { flag, type Page, pick, props, text } from '../types'

export const page: Page = {
  when: 'Use a badge for a short fact about something nearby. If it can be pressed, make it a button. One or two on an item is plenty.',
  bench: {
    controls: [text('children', 'Text', 'Low stock'), pick('tone', 'Tone', ['plain', 'good', 'warn', 'bad'], 'warn'), flag('dot', 'Dot', true), flag('outline', 'Outline')],
    show: ({ children, ...v }) => <Badge {...v}>{children}</Badge>,
    code: ({ children, ...v }) => `<Badge${props(v, { tone: 'plain' })}>${children}</Badge>`,
  },
  examples: [
    { show: 'OrderStatus', title: 'Order status', note: 'In busy tables, an icon and a word are calmer than a filled badge.' },
    { show: 'Looks', title: 'Looks' },
    { show: 'Removable', title: 'Removable', note: 'For filters and tags.' },
    { show: 'Counts', title: 'Counts' },
  ],
  states: [
    { name: 'Normal', show: <Badge>Draft</Badge> },
    { name: 'Good', show: <Badge tone="good">Paid</Badge> },
    { name: 'Warning', show: <Badge tone="warn">Late</Badge> },
    { name: 'Bad', show: <Badge tone="bad">Failed</Badge> },
  ],
  options: [
    ['tone', 'plain, good, warn or bad.', 'plain'],
    ['dot', 'A coloured dot before the text.'],
    ['icon', 'An icon before the text.'],
    ['outline', 'A thin outline in place of the grey fill.'],
    ['onRemove', 'Adds a remove button.'],
    ['name', 'What the remove button calls it, when the text is not plain words.'],
  ],
}

export function OrderStatus() {
  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
      {statuses.map((s) => <StatusMark key={s} status={s} />)}
    </div>
  )
}

export function Looks() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>Draft</Badge>
      <Badge outline>Sample</Badge>
      <Badge dot tone="good">Paid</Badge>
      <Badge dot tone="warn">Due Friday</Badge>
      <Badge dot tone="bad">12 days late</Badge>
      <Badge icon={<TagIcon aria-hidden />}>Trade price</Badge>
    </div>
  )
}

export function Removable() {
  const all = ['Outdoor', 'Bathroom', 'Frost-proof']
  const [tags, setTags] = useState(all)
  if (!tags.length) return <Button look="secondary" size="small" onClick={() => setTags(all)}>Put them back</Button>
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {tags.map((t) => <Badge key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Badge>)}
    </div>
  )
}

export function Counts() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <Button look="secondary">Messages <Count value={3} label="unread" /></Button>
      <Button look="secondary">Orders <Count value={148} label="open" /></Button>
      <span className="relative">
        <Button look="quiet" icon aria-label="Alerts, 2 new"><BellIcon /></Button>
        <i aria-hidden className="absolute end-1.5 top-1.5 size-2 rounded-full bg-bad ring-2 ring-panel" />
      </span>
    </div>
  )
}
