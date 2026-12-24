import { useRef } from 'react'
import { FileDrop } from '@/ui/file-drop'
import { flag, type Page, pick, text } from '../types'

/** Stands in for a real upload. Replace it with a request to your own server. */
function pretend(_: File, progress: (percent: number) => void, signal: AbortSignal) {
  return new Promise<void>((done, fail) => {
    let percent = 0
    const timer = setInterval(() => {
      percent += 10
      progress(percent)
      if (percent < 100) return
      clearInterval(timer)
      done()
    }, 150)
    signal.addEventListener('abort', () => {
      clearInterval(timer)
      fail(new Error('Stopped'))
    })
  })
}

export const page: Page = {
  when: 'Use it whenever people add their own files. Say which kinds and sizes are allowed before they choose, not after.',
  bench: {
    controls: [text('label', 'Label', 'Add photos of the room'), pick('limit', 'Largest file, in MB', ['2', '10', '50'], '10'), flag('many', 'More than one', true)],
    show: (v) => <FileDrop className="max-w-md" label={String(v.label)} types={['.jpg', '.png']} limit={Number(v.limit)} many={!!v.many} send={pretend} />,
    code: (v) => `<FileDrop\n  label="${v.label}"\n  types={['.jpg', '.png']}\n  limit={${v.limit}}${v.many ? '\n  many' : ''}\n  send={async (file, progress, signal) => {\n    // Send the file, and call progress with 0 to 100.\n  }}\n/>`,
  },
  examples: [{ show: 'Fails', title: 'When an upload fails', note: 'The first try always fails here. Press the round arrow to try again.' }],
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
