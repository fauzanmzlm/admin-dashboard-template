import { FireIcon, HeartIcon, PackageIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Avatar } from '@/ui/avatar'
import { Button } from '@/ui/button'
import { Count } from '@/ui/badge'
import { Media } from '@/ui/media'
import { toast } from '@/ui/toast'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it whenever a face, icon or thumbnail belongs with a few lines of text. For a picture people should look at first, use a card.',
  examples: [
    { show: 'Comments', title: 'Comments and replies', note: 'Replies can go as deep as you need.', wide: true },
    { show: 'Activity', title: 'Activity', wide: true },
    { show: 'Messages', title: 'Messages', wide: true },
  ],
  options: [
    ['art', 'The avatar, icon or thumbnail.'],
    ['title', 'The first line.'],
    ['aside', 'Small text beside the title, such as a time.'],
    ['actions', 'Quiet buttons below the text.'],
    ['under', 'Replies, indented to line up with the text.'],
  ],
}

export function Comments() {
  const [liked, setLiked] = useState(false)
  return (
    <div className="max-w-xl">
      <Media
        art={<Avatar name="Teresa Quintela" decorative />}
        title="Teresa Quintela"
        aside="Yesterday, 16:20"
        actions={
          <>
            <Button look="quiet" size="small" aria-pressed={liked} onClick={() => setLiked(!liked)}><HeartIcon weight={liked ? 'fill' : 'regular'} aria-hidden /> {liked ? 'Liked' : 'Like'}</Button>
            <Button look="quiet" size="small" onClick={() => toast('Reply box opened')}>Reply</Button>
          </>
        }
        under={
          <Media art={<Avatar name="Inês Matos" size="small" decorative />} title="Inês Matos" aside="Today, 09:05">
            It is. The first load in kiln 1 ran cooler, so I've set those aside for you to check.
          </Media>
        }
      >
        Is the blue on the last batch a touch lighter, or is that the light in here?
      </Media>
    </div>
  )
}

export function Activity() {
  const events = [
    [<FireIcon key="i" weight="fill" className="text-chart-4" />, 'Kiln 4 started Rossio ring', '12:00'],
    [<PackageIcon key="i" weight="fill" />, 'Order 48208 is being packed', '11:42'],
    [<WarningCircleIcon key="i" weight="fill" className="text-bad" />, "Greta Lindqvist's payment was refused", '10:15'],
  ] as const
  return (
    <ol className="grid max-w-md gap-4">
      {events.map(([icon, title, time]) => (
        <li key={title}>
          <Media art={<span aria-hidden className="grid size-9 place-items-center rounded-full bg-fill">{icon}</span>} title={title}>{time}</Media>
        </li>
      ))}
    </ol>
  )
}

export function Messages() {
  const people = [['Ade Oduya', 'Could the Tejo leaf arrive before Friday?', '14:10', 2], ['Joost van Rijn', 'Thanks, all four boxes are here.', '13:32', 0], ['Hotel Brisa', 'The side entrance is easier for the truck.', '11:08', 0]] as const
  return (
    <ul className="max-w-md divide-y divide-line">
      {people.map(([name, words, time, unread]) => (
        <li key={name} className="flex items-center gap-3 py-3">
          <Media art={<Avatar name={name} decorative />} title={name} aside={time}><span className="line-clamp-1">{words}</span></Media>
          {unread > 0 && <Count value={unread} label="unread" />}
        </li>
      ))}
    </ul>
  )
}
