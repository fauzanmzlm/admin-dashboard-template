import { CheckIcon, FireIcon, PackageIcon, WarningIcon } from '@phosphor-icons/react'
import { Timeline } from '@/ui/timeline'
import { flag, type Page } from '../types'

const order = [
  { title: 'Order placed', when: '14 Dec, 10:20', mark: <CheckIcon />, children: '2,900 Telaga ring for the lobby' },
  { title: 'First firing', when: '17 Dec, 08:00', mark: <FireIcon /> },
  { title: 'One tray cracked', when: '18 Dec, 16:40', tone: 'bad' as const, mark: <WarningIcon />, children: 'Forty tiles go again in the next load.' },
  { title: 'Packing', when: 'Now', tone: 'strong' as const, mark: <PackageIcon />, children: 'Leaves on 29 December at 08:00' },
]

export const page: Page = {
  when: 'Use it for a story with an order: a delivery, a history, a case. Put the newest first when people check back often, and last when they read it once.',
  bench: {
    controls: [flag('sides', 'Times at the side', true)],
    show: (v) => <div className="w-full max-w-md"><Timeline label="Order from Hotel Bayu" moments={order} sides={!!v.sides} /></div>,
    code: (v) => `<Timeline\n  label="Order from Hotel Bayu"${v.sides ? '\n  sides' : ''}\n  moments={[\n    { title: 'Order placed', when: '14 Dec, 10:20', mark: <CheckIcon />, children: '2,900 Telaga ring for the lobby' },\n    { title: 'First firing', when: '17 Dec, 08:00', mark: <FireIcon /> },\n    { title: 'One tray cracked', when: '18 Dec, 16:40', tone: 'bad', mark: <WarningIcon /> },\n    { title: 'Packing', when: 'Now', tone: 'strong', mark: <PackageIcon /> },\n  ]}\n/>`,
  },
  examples: [{ show: 'Plain', title: 'Plain dots', note: 'Enough when every step is the same kind of thing.' }],
  options: [
    ['moments', 'Each has a title and a time, and may have a mark, a tone and more text.'],
    ['sides', 'Puts the times in their own column on wide screens.', 'under the title'],
  ],
}

export function Plain() {
  return <Timeline label="History of the workshop" moments={[
    { title: 'Four kilns', when: '2024', tone: 'strong' }, { title: 'Showroom in Kota Kinabalu', when: '2018' }, { title: 'Showroom in Kuala Lumpur', when: '2004' }, { title: 'One kiln in a garage', when: '1987' },
  ]} />
}
