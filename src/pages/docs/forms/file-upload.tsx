import { useRef, useState } from 'react'
import { pretend } from '@/demo/upload'
import { Button } from '@/ui/button'
import { TextArea } from '@/ui/field'
import { FileDrop } from '@/ui/file-drop'
import { FileSlots } from '@/ui/file-slots'
import { toast } from '@/ui/toast'
import { flag, type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use the box when files are the main thing on the page, and the slim or button look when they are one question of many. If you need certain documents, name a place for each. Say which kinds and sizes are allowed before people choose, not after.',
  bench: {
    controls: [text('label', 'Label', 'Add photos of the room'), pick('look', 'Look', ['box', 'slim', 'button', 'grid', 'cover', 'table'], 'box'), pick('limit', 'Largest file, in MB', ['2', '10', '50'], '10'), flag('many', 'More than one', true), flag('later', 'Upload with a button')],
    show: (v) => <FileDrop key={`${v.look} ${v.many} ${v.later}`} className="max-w-md" look={v.look as 'box'} label={String(v.label)} types={['.jpg', '.png']} limit={Number(v.limit)} many={!!v.many && v.look !== 'cover'} later={!!v.later} send={pretend} />,
    code: (v) => `<FileDrop\n  ${v.look === 'box' ? '' : `look="${v.look}"\n  `}label="${v.label}"\n  types={['.jpg', '.png']}\n  limit={${v.limit}}${v.many && v.look !== 'cover' ? '\n  many' : ''}${v.later ? '\n  later' : ''}\n  send={async (file, progress, signal) => {\n    // Send the file, and call progress with 0 to 100.\n  }}\n/>`,
  },
  examples: [
    { show: 'Pictures', title: 'Picture grid', note: 'Drag pictures into order. With the keyboard, press space on one, then the arrow keys. The first is the cover.', wide: true },
    { show: 'Banner', title: 'Large picture', note: 'For one wide picture, such as the top of a page.', wide: true },
    { show: 'Documents', title: 'Table, sent with a button', note: 'Choose several files, then upload them together. Up to 8, and the same file is never added twice.', wide: true },
    { show: 'Slots', title: 'A place for each file', note: 'Press Send to see what is missing. You can also drop a file on its row.', wide: true },
    { show: 'Slim', title: 'One line in a form', note: 'A new file takes the place of the last one.' },
    { show: 'Attached', title: 'Button in a message', note: 'Drop a file anywhere on this page, or paste a screenshot, and it lands here.' },
    { show: 'Fails', title: 'When an upload fails', note: 'The first try always fails here. Press the round arrow to try again.' },
  ],
  keys: [[['Enter', 'Space'], 'Opens your files'], [['Tab'], 'Moves to the button that stops, tries again or removes'], [['Space', 'Arrow keys'], 'Picks up a picture in the grid, and moves it']],
  options: [
    ['label', 'What to add, as an instruction.'],
    ['look', 'box, slim, button, grid, cover or table. For named places, use FileSlots.', 'box'],
    ['types', 'The endings allowed, such as .png and .pdf.'],
    ['limit', 'The largest file, in megabytes. Check it on your server too.'],
    ['many', 'Lets people add more than one.', 'a new file replaces the last'],
    ['most', 'The most files.', 'any number'],
    ['saved', 'Files that are there already, for a page to edit something.'],
    ['later', 'Waits for a button before anything is sent.', 'files go at once'],
    ['anywhere', 'Takes files dropped anywhere on the page, and pasted pictures. For one field in a page.', 'only on the field'],
    ['send', 'Sends one file. Report progress from 0 to 100, and throw when it fails.', 'files stay in the browser'],
    ['onChange', 'Gets the files that have arrived, in order.'],
  ],
}

/** A drawn tile as a picture file, so the demo has something to show. */
const tile = (ground: string, ink: string, path: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${ground}"/><path d="${path}" fill="${ink}"/></svg>`)}`
const saved = [
  { id: 'a', name: 'Hall floor.jpg', size: 2_400_000, picture: tile('#F6F5EF', '#1F3FB5', 'M0 0h20a20 20 0 0 1-20 20zM40 40H20a20 20 0 0 1 20-20z') },
  { id: 'b', name: 'Stairs.jpg', size: 1_800_000, picture: tile('#E3A72F', '#8C3A1F', 'M0 0h40L0 40z') },
  { id: 'c', name: 'Kitchen wall.jpg', size: 3_100_000, picture: tile('#86B49B', '#F6F5EF', 'M20 4 36 20 20 36 4 20z') },
]

export function Pictures() {
  return <FileDrop look="grid" className="max-w-xl" label="Photos of the room" types={['.jpg', '.png', '.webp']} limit={10} many most={8} saved={saved} send={pretend} />
}

export function Banner() {
  return <FileDrop look="cover" className="max-w-2xl" label="Add a cover picture" hint="A wide .jpg or .png works best, up to 10 MB." types={['.jpg', '.png']} limit={10} send={pretend} />
}

export function Documents() {
  return <FileDrop look="table" later many most={8} label="Add documents" types={['.pdf', '.docx', '.xlsx', '.zip']} limit={25} saved={[{ id: 'q', name: 'Quote for Hotel Brisa.pdf', size: 214_000 }, { id: 'm', name: 'Room sizes.xlsx', size: 48_000 }]} send={pretend} />
}

export function Slots() {
  const [tried, setTried] = useState(false)
  const [here, setHere] = useState<string[]>([])
  const need = ['id', 'contract']
  return (
    <div className="grid max-w-xl gap-4">
      <FileSlots
        label="To open a trade account" types={['.pdf', '.jpg', '.png']} limit={10} send={pretend} tried={tried}
        onChange={(files) => setHere(Object.keys(files).filter((id) => files[id]))}
        slots={[{ id: 'id', name: 'ID card', need: true, hint: 'The front, as a photo or PDF' }, { id: 'contract', name: 'Signed contract', need: true, types: ['.pdf'] }, { id: 'tax', name: 'Tax form', hint: 'Only if you buy outside Portugal' }]}
      />
      <Button className="justify-self-start" onClick={() => { setTried(true); if (need.every((id) => here.includes(id))) toast('Sent. We answer within a day.') }}>Send</Button>
    </div>
  )
}

export function Slim() {
  return <FileDrop look="slim" className="max-w-md" label="Your logo" types={['.svg', '.png']} limit={2} send={pretend} />
}

export function Attached() {
  const [words, setWords] = useState('')
  return (
    <div className="grid w-full max-w-md gap-3">
      <TextArea label="Message" rows={3} value={words} onChange={setWords} />
      <FileDrop look="button" anywhere many label="Attach" types={['.jpg', '.png', '.pdf', '.docx', '.xlsx', '.zip']} limit={25} send={pretend} />
    </div>
  )
}

export function Fails() {
  const tries = useRef(0)
  return (
    <FileDrop
      className="max-w-md"
      label="Add a floor plan"
      types={['.pdf', '.png', '.jpg']}
      limit={10}
      send={async (file, progress, signal) => {
        await pretend(file, progress, signal)
        if (tries.current++ % 2 === 0) throw new Error('Demo error')
      }}
    />
  )
}
