import { useState } from 'react'
import floor from '@/demo/media/laying-a-floor.jpg'
import { Tile } from '@/demo/tiles'
import { Avatar, AvatarGroup } from '@/ui/avatar'
import { flag, type Page, pick } from '../types'

const ratio: Record<string, string> = { wide: 'aspect-video', square: 'aspect-square', tall: 'aspect-3/4' }
const corner: Record<string, string> = { none: '', small: 'rounded-md', large: 'rounded-xl', round: 'rounded-full' }

export const page: Page = {
  when: 'Give every picture that says something a short description. If it only decorates, leave the description empty so it is skipped.',
  bench: {
    controls: [pick('shape', 'Shape', ['wide', 'square', 'tall']), pick('corners', 'Corners', ['none', 'small', 'large', 'round'], 'large'), flag('caption', 'Caption', true)],
    show: (v) => (
      <figure className="w-full max-w-64">
        <img src={floor} alt="A floor of blue and white arc tiles" className={`w-full object-cover ${ratio[String(v.shape)]} ${corner[String(v.corners)]}`} />
        {v.caption && <figcaption className="mt-2 text-[0.8125rem] text-ink-2">Alfama arc, every second tile turned</figcaption>}
      </figure>
    ),
    code: (v) => `<figure>\n  <img\n    src={floor}\n    alt="A floor of blue and white arc tiles"\n    className="w-full object-cover ${ratio[String(v.shape)]} ${corner[String(v.corners)]}"\n  />${v.caption ? '\n  <figcaption className="mt-2 text-[0.8125rem] text-ink-2">\n    Alfama arc, every second tile turned\n  </figcaption>' : ''}\n</figure>`,
  },
  examples: [
    { show: 'Avatars', title: 'Avatars', note: 'Initials stand in when there is no photo, or it fails.' },
    { show: 'Group', title: 'Avatar group' },
    { show: 'Mosaic', title: 'Mosaic', wide: true },
    { show: 'Fallback', title: 'When a picture fails', note: 'The space stays the same size and says what is missing.' },
  ],
  options: [
    ['Avatar name', 'Read aloud, and used for the initials.'],
    ['Avatar src', 'A photo.', 'initials'],
    ['Avatar size', 'small, medium or large.', 'medium'],
    ['Avatar online', 'Adds a green dot, and says so aloud.'],
    ['AvatarGroup max', 'How many to show before "+2".', '4'],
  ],
}

export function Avatars() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <Avatar name="Inês Matos" size="small" />
      <Avatar name="Ade Oduya" online />
      <Avatar name="Greta Lindqvist" src="/missing.jpg" />
      <Avatar name="Hotel Brisa" square />
      <Avatar name="Teresa Quintela" size="large" src={floor} />
    </div>
  )
}

export function Group() {
  return <AvatarGroup people={['Inês Matos', 'Ade Oduya', 'Greta Lindqvist', 'Joost van Rijn', 'Teresa Quintela', 'Ines Vidal'].map((name) => ({ name }))} />
}

export function Mosaic() {
  return (
    <div className="mx-auto grid max-w-lg grid-cols-3 gap-2">
      <img src={floor} alt="A finished floor of Alfama arc tiles" className="col-span-2 row-span-2 size-full rounded-s-xl object-cover" />
      <Tile id="belem" className="block w-full rounded-se-xl" />
      <Tile id="tejo" className="block w-full rounded-ee-xl" />
    </div>
  )
}

export function Fallback() {
  const [failed, setFailed] = useState(false)
  return (
    <div className="aspect-video w-full max-w-64 overflow-hidden rounded-xl bg-fill">
      {failed ? (
        <p className="grid size-full place-items-center p-4 text-center text-ink-2">Photo of the Lagoa pool didn't load</p>
      ) : (
        <img src="/missing.jpg" alt="The Lagoa pool" onError={() => setFailed(true)} className="size-full object-cover" />
      )}
    </div>
  )
}
