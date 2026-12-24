import { CodeBlock } from '@/ui/code-block'
import { flag, type Page } from '../types'

const sample = `import { Gauge } from '@/ui/charts/gauge'

// The kiln is safe up to 1,100 °C.
export function Kiln({ heat }: { heat: number }) {
  return (
    <Gauge
      label="Kiln 4"
      value={heat}
      max={1300}
      limit={1100}
    />
  )
}`

export const page: Page = {
  when: 'Use it to show code people will read or copy. It colours TypeScript, JSX, CSS and JSON well enough for examples, and adds almost nothing to your page.',
  bench: {
    controls: [flag('numbers', 'Line numbers', true), flag('mark', 'Point out a line', true)],
    show: (v) => <CodeBlock name="kiln.tsx" code={sample} numbers={!!v.numbers} mark={v.mark ? [10] : []} />,
    code: (v) => `<CodeBlock name="kiln.tsx" code={code}${v.numbers ? ' numbers' : ''}${v.mark ? ' mark={[10]}' : ''} />`,
  },
  examples: [],
  options: [['code', 'The text to show.'], ['name', 'What it is, such as a file name.'], ['numbers', 'Counts the lines. They are left out when people copy.', 'no numbers'], ['mark', 'Lines to point out, counted from 1.', 'none']],
}
