import { useState } from 'react'
import { HoldButton } from '@/ui/hold-button'
import { toast } from '@/ui/toast'
import { type Page, pick } from '../types'

export const page: Page = {
  when: 'Use it for an action that is hard to undo and done often enough that a dialog would get in the way. For something rare and serious, use a dialog that explains what will be lost.',
  bench: {
    controls: [pick('time', 'Hold for', ['800', '1200', '2000'], '1200')],
    show: (v) => <HoldButton time={Number(v.time)} onHold={() => toast('Kiln stopped')}>Hold to stop the kiln</HoldButton>,
    code: (v) => `<HoldButton${v.time === '1200' ? '' : ` time={${v.time}}`} onHold={stopKiln}>\n  Hold to stop the kiln\n</HoldButton>`,
  },
  examples: [{ show: 'Remove', title: 'In a list', note: 'Works with space and Enter too.' }],
  options: [['onHold', 'Runs when the button has been held long enough.'], ['time', 'How long, in milliseconds.', '1200']],
}

export function Remove() {
  const [drafts, setDrafts] = useState(['Draft for Lagoa', 'Draft for Nordhavn', 'Old price list'])
  if (!drafts.length) return <p className="text-ink-2">No drafts left.</p>
  return <ul className="w-full max-w-sm">{drafts.map((d) => <li key={d} className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0">{d}<HoldButton size="small" aria-label={`Hold to delete ${d}`} onHold={() => setDrafts(drafts.filter((x) => x !== d))}>Hold to delete</HoldButton></li>)}</ul>
}
