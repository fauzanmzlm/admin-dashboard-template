import { useState } from 'react'
import { rightNow, startNotices } from '@/demo/notices'
import { arrive } from '@/lib/notices'
import { Button } from '@/ui/button'
import { NoticeBell, Notices, patched } from '@/ui/notices'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for things that happened while someone was away. For the result of something they just did, use a notification that goes away by itself.',
  examples: [
    { show: 'Bell', title: 'Behind a bell', note: 'The same one is in the top bar. Repeats share a line, and some can be answered on the spot.' },
    { show: 'Arrives', title: 'Something new arrives', note: 'Watch the bell in the top bar. In your app, call it when your server sends something.' },
    { show: 'List', title: 'On its own', note: 'For a page or a side panel.' },
  ],
  options: [
    ['notices', 'Each has a title, a day and a time. A name shows initials, and otherwise the tone picks an icon.'],
    ['onChange', 'Gets the ids and what is new about them, such as read.'],
    ['onOpen', 'Someone pressed one. Take them to the thing itself.'],
    ['today', 'The day it is for the person, so the list can say Today and Yesterday.'],
    ['all', 'The page with all of them.', 'no See all'],
    ['fold', 'On a notice. Those with the same id and day share a line.', 'a line each'],
    ['ask', 'On a notice. Answers as buttons, with the main one last.'],
    ['arrive', 'Adds one to the shared list in src/lib/notices.ts. It follows what people chose in the settings.'],
  ],
}

export function Bell() {
  const [notices, setNotices] = useState(startNotices)
  return <NoticeBell notices={notices} today={rightNow().day} onChange={(ids, patch) => setNotices((all) => patched(all, ids, patch))} />
}

const news = [
  { title: 'Northam Bakery placed an order', words: '220 Kinta arc for a shop counter', who: 'Miguel Reyes', kind: 'orders', to: '/orders' },
  { title: 'Kiln 2 got too hot', words: 'It passed 1,200 °C. Someone has to look at it.', tone: 'problem', kind: 'alarms', to: '/' },
  { title: 'Farah mentioned you', words: 'Shall we show the new blue at the fair?', who: 'Farah Idris', kind: 'mentions', to: '/chat' },
] as const

export function Arrives() {
  const [next, setNext] = useState(0)
  const send = () => {
    const one = news[next % news.length]
    if (one) arrive({ id: `new-${next}`, ...rightNow(), ...one })
    setNext(next + 1)
  }
  return <Button look="secondary" onClick={send}>Send me one</Button>
}

export function List() {
  const [notices, setNotices] = useState(startNotices)
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl pt-3 ring-1 ring-line">
      <Notices notices={notices} today={rightNow().day} onChange={(ids, patch) => setNotices((all) => patched(all, ids, patch))} />
    </div>
  )
}
