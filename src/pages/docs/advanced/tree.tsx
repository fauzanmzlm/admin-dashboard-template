import { FileIcon, FolderIcon, ImageIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Branch, Tree } from '@/ui/tree'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for things that sit inside each other at any depth, such as folders. For two fixed levels, an accordion or a grouped list is easier.',
  examples: [{ show: 'Files', title: 'Files', note: 'Arrow keys open, close and move. Type a letter to jump to a name.' }, { show: 'Teams', title: 'With numbers' }],
  options: [
    ['branches', 'Each has an id and a name, and may have an icon, a note at the end and children.'],
    ['startOpen', 'The ids that are open at first.', 'all closed'],
    ['picked, onPick', 'Which one is chosen, and what happens when that changes.'],
  ],
}

export function Files() {
  const [picked, setPicked] = useState('bayu-floor')
  const folder = <FolderIcon weight="fill" aria-hidden className="text-ink-3" />
  const branches: Branch[] = [
    { id: 'projects', name: 'Projects', icon: folder, children: [
      { id: 'bayu', name: 'Hotel Bayu', icon: folder, children: [{ id: 'bayu-floor', name: 'Floor plan.pdf', icon: <FileIcon aria-hidden /> }, { id: 'bayu-photo', name: 'Lobby.jpg', icon: <ImageIcon aria-hidden /> }] },
      { id: 'lagun', name: 'Lagun pool house', icon: folder, children: [{ id: 'lagun-plan', name: 'Pool edge.pdf', icon: <FileIcon aria-hidden /> }] },
    ] },
    { id: 'glazes', name: 'Glaze recipes', icon: folder, children: [{ id: 'cobalt', name: 'Cobalt.xlsx', icon: <FileIcon aria-hidden /> }, { id: 'celadon', name: 'Celadon.xlsx', icon: <FileIcon aria-hidden /> }] },
    { id: 'prices', name: 'Price list 2027.pdf', icon: <FileIcon aria-hidden /> },
  ]
  return <div className="w-full max-w-xs"><Tree label="Files" branches={branches} startOpen={['projects', 'bayu']} picked={picked} onPick={(b) => !b.children && setPicked(b.id)} /></div>
}

export function Teams() {
  const branches: Branch[] = [
    { id: 'ipoh', name: 'Ipoh', aside: 5, children: [{ id: 'kilns', name: 'Kilns', aside: 2 }, { id: 'design', name: 'Design', aside: 1 }, { id: 'office', name: 'Office and packing', aside: 2 }] },
    { id: 'kuala-lumpur', name: 'Kuala Lumpur', aside: 2, children: [{ id: 'sales', name: 'Sales', aside: 1 }, { id: 'showroom', name: 'Showroom', aside: 1 }] },
  ]
  return <div className="w-full max-w-xs"><Tree label="People by place" branches={branches} startOpen={['ipoh', 'kuala-lumpur']} /></div>
}
