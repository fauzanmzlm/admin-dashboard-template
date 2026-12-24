import { useState } from 'react'
import { notices as start } from '@/demo/notices'
import { NoticeBell, Notices } from '@/ui/notices'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for things that happened while someone was away. For the result of something they just did, use a notification that goes away by itself.',
  examples: [{ show: 'Bell', title: 'Behind a bell', note: 'The same one is in the top bar.' }, { show: 'List', title: 'On its own', note: 'For a page or a side panel.' }],
  options: [
    ['notices', 'Each has a title, a time and a day. A name shows initials, and otherwise the kind picks an icon.'],
    ['onChange', 'Gets the list after something is read.'],
    ['onOpen', 'Someone pressed one. Take them to the thing itself.'],
  ],
}

export function Bell() {
  return <NoticeBell start={start} />
}

export function List() {
  const [notices, setNotices] = useState(start)
  return <div className="w-full max-w-md overflow-hidden rounded-xl ring-1 ring-line"><div className="pt-3"><Notices notices={notices} onChange={setNotices} /></div></div>
}
