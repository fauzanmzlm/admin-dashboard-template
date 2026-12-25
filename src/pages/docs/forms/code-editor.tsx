import { useState } from 'react'
import { checkJson, CodeEditor } from '@/ui/code-editor'
import type { Page } from '../types'

export const page: Page = {
  when: 'Use it for short pieces, such as settings in JSON or a few lines of CSS. For whole files, with completion and search, add a full editor such as CodeMirror.',
  examples: [
    { show: 'Json', title: 'Checks JSON', note: 'Take a comma away, and it points to the line.', wide: true },
    { show: 'Css', title: 'Your own check', note: 'Any function can look at the code. This one wants a colour from the theme.', wide: true },
    { show: 'Fixed', title: 'Only to read', wide: true },
  ],
  keys: [[['Tab'], 'Moves the line in'], [['Shift', 'Tab'], 'Moves it back out'], [['Esc', 'Tab'], 'Leaves the field'], [['Enter'], 'Starts the next line at the same depth']],
  options: [
    ['value, onChange', 'The code.'],
    ['check', 'Looks for a mistake while people type. Returns what to say, and the line. checkJson is ready to use.'],
    ['rows', 'The fewest lines to show.', '6'],
    ['readOnly', 'Can be read and copied, but not changed.'],
  ],
}

export function Json() {
  const [code, setCode] = useState('{\n  "kiln": 2,\n  "heat": 980,\n  "tiles": ["alfama", "tejo"],\n  "email_when_done": true\n}')
  return <CodeEditor className="mx-auto max-w-2xl" label="Kiln settings" hint="Press Esc, then Tab, to leave with the keyboard." check={checkJson} value={code} onChange={setCode} />
}

export function Css() {
  const [code, setCode] = useState('.receipt {\n  color: #1f3fb5;\n  padding: 1rem;\n}')
  const check = (css: string) => {
    const at = css.split('\n').findIndex((line) => /#[\da-f]{3,8}\b/i.test(line))
    return at < 0 ? undefined : { line: at + 1, say: `Use a colour from the theme on line ${at + 1}, such as var(--ink).` }
  }
  return <CodeEditor className="mx-auto max-w-2xl" rows={5} label="Receipt styles" check={check} value={code} onChange={setCode} />
}

export function Fixed() {
  return <CodeEditor readOnly className="mx-auto max-w-2xl" rows={2} label="Address for your app" value={"const shop = 'https://api.metadata.example/v2'\nexport default shop"} onChange={() => {}} />
}
