import { useRef } from 'react'
import { pretend } from '@/demo/upload'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { FileDrop } from '@/ui/file-drop'
import { toast } from '@/ui/toast'
import { flag, type Page, pick, text } from '../types'

export const page: Page = {
  when: 'Use it whenever people add their own files. Say which kinds and sizes are allowed before they choose, not after.',
  bench: {
    controls: [text('label', 'Label', 'Add photos of the room'), pick('limit', 'Largest file, in MB', ['2', '10', '50'], '10'), flag('many', 'More than one', true)],
    show: (v) => <FileDrop className="max-w-md" label={String(v.label)} types={['.jpg', '.png']} limit={Number(v.limit)} many={!!v.many} send={pretend} />,
    code: (v) => `<FileDrop\n  label="${v.label}"\n  types={['.jpg', '.png']}\n  limit={${v.limit}}${v.many ? '\n  many' : ''}\n  send={async (file, progress, signal) => {\n    // Send the file, and call progress with 0 to 100.\n  }}\n/>`,
  },
  examples: [
    { show: 'Fails', title: 'When an upload fails', note: 'The first try always fails here. Press the round arrow to try again.' },
    { show: 'Single', title: 'One file only', note: 'A new file takes the place of the last one.' },
    { show: 'InForm', title: 'With other questions', note: 'People can finish the form while the file is on its way.' },
  ],
  keys: [[['Enter', 'Space'], 'Opens your files'], [['Tab'], 'Moves to the button that stops, tries again or removes']],
  options: [
    ['label', 'What to add, as an instruction.'],
    ['types', 'The endings allowed, such as .png and .pdf.'],
    ['limit', 'The largest file, in megabytes. Check it on your server too.'],
    ['many', 'Lets people add more than one.', 'a new file replaces the last'],
    ['send', 'Sends one file. Report progress from 0 to 100, and throw when it fails.'],
  ],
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

export function Single() {
  return <FileDrop className="max-w-md" label="Add your logo" types={['.svg', '.png']} limit={2} send={pretend} />
}

export function InForm() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <TextField label="Room" autoComplete="off" placeholder="Bathroom upstairs" />
      <FileDrop label="Photos of the room" types={['.jpg', '.png']} limit={10} many send={pretend} />
      <Button className="justify-self-start" onClick={() => toast('Room added')}>Add room</Button>
    </div>
  )
}
