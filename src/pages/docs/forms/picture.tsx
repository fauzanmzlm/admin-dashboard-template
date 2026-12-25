import { useState } from 'react'
import { PictureField } from '@/ui/picture-field'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for one picture that has to fit a shape, such as a face or a cover. For many files, or files that aren’t pictures, use File upload.',
  examples: [
    { show: 'Face', title: 'A round photo', note: 'Choose a picture from your device. It stays in this tab and isn’t sent anywhere.' },
    { show: 'Cover', title: 'A wide cover', note: 'The size of the finished picture is shown below.' },
  ],
  keys: [[['←', '→', '↑', '↓'], 'Moves the picture in its frame'], [['Shift', '→'], 'Moves it in bigger steps'], [['Tab'], 'Goes on to the zoom and the turn button']],
  options: [
    ['value, onChange', 'An address to show at once, and the file to send to your server.'],
    ['shape', 'round, square or wide.', 'square'],
    ['width', 'How wide the finished picture is, in pixels.', '640'],
    ['limit', 'The largest file, in megabytes.', '10'],
    ['empty', 'What to show while there is no picture, such as initials.', 'an icon'],
  ],
}

export function Face() {
  const [src, setSrc] = useState<string>()
  return <PictureField label="Your photo" shape="round" value={src} onChange={setSrc} empty={<span aria-hidden className="text-xl font-[620] text-ink">IM</span>} />
}

export function Cover() {
  const [src, setSrc] = useState<string>()
  const [size, setSize] = useState<number>()
  return (
    <div className="grid gap-3">
      <PictureField
        label="Cover of the page" shape="wide" width={1280} value={src}
        onChange={(next, file) => {
          setSrc(next)
          setSize(file?.size)
        }}
      />
      <p role="status" className="text-ink-2 empty:hidden">{size ? `1280 by 720 pixels, ${Math.max(1, Math.round(size / 1000))} KB` : ''}</p>
    </div>
  )
}
