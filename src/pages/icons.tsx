// From another entry than the rest of the app, so the whole set stays out of every other page.
import * as library from '@phosphor-icons/react/ssr'
import type { Icon as IconType } from '@phosphor-icons/react'
import { icons } from '@phosphor-icons/core'
import { useDeferredValue, useState } from 'react'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { Empty } from '@/ui/bits'
import { Button } from '@/ui/button'
import { CodeBlock } from '@/ui/code-block'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Slider } from '@/ui/slider'

const weights = ['thin', 'light', 'regular', 'bold', 'fill', 'duotone'] as const
const parts = library as unknown as Record<string, IconType | undefined>
const all = icons.flatMap((i) => {
  const Icon = parts[`${i.pascal_name}Icon`]
  const words = [i.name.replaceAll('-', ' '), ...i.tags, ...i.categories].join(' ').toLowerCase()
  return Icon ? [{ name: `${i.pascal_name}Icon`, plain: i.name.replaceAll('-', ' '), groups: i.categories as readonly string[], words, Icon }] : []
})
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const groups = [...new Set(all.flatMap((i) => i.groups))].sort().map((g) => ({ value: g, label: sentence(g) }))
const step = 210

export function Icons() {
  const [typed, setTyped] = useState('')
  const [weight, setWeight] = useState<(typeof weights)[number]>('regular')
  const [group, setGroup] = useState('any')
  const [size, setSize] = useState(26)
  const [shown, setShown] = useState(step)
  const [picked, setPicked] = useState('BasketIcon')
  const search = useDeferredValue(typed.trim().toLowerCase())

  const found = all
    .filter((i) => (group === 'any' || i.groups.includes(group)) && search.split(/\s+/).every((w) => i.words.includes(w)))
    // Names that start with the search first, then names that hold it.
    .sort((a, b) => Number(b.plain.startsWith(search)) - Number(a.plain.startsWith(search)) || Number(b.plain.includes(search)) - Number(a.plain.includes(search)))
  const choice = all.find((i) => i.name === picked)
  return (
    <>
      <h1>Icons</h1>
      <p className="mt-1.5 max-w-2xl text-ink-2">{count(all.length)} icons from Phosphor, in six weights, free for commercial work. Only the ones you import end up in your project.</p>
      <div className="mt-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_10rem_12rem]">
        <TextField label="Search icons" placeholder="truck, money, arrow" value={typed} onValueChange={(v) => { setTyped(v); setShown(step) }} />
        <Select label="Group" value={group} onChange={(v) => { setGroup(v); setShown(step) }} options={[{ value: 'any', label: 'Any group' }, ...groups]} />
        <Select label="Weight" value={weight} onChange={(v) => setWeight(v as typeof weight)} options={weights.map((w) => ({ value: w, label: sentence(w) }))} />
        <Slider label="Size" min={16} max={40} step={2} format={(n) => `${n} px`} value={size} onChange={setSize} />
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Results" className="min-w-0">
          <p role="status" className="mb-3 text-ink-2">{found.length === all.length ? 'All icons' : `${count(found.length)} ${found.length === 1 ? 'icon' : 'icons'}`}</p>
          {found.length ? (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1.5">
              {found.slice(0, shown).map(({ name, plain, Icon }) => (
                <li key={name}>
                  <button type="button" title={plain} aria-label={plain} aria-pressed={name === picked} onClick={() => setPicked(name)} className={cx('grid aspect-square w-full place-items-center rounded-xl', name === picked ? 'bg-fill ring-2 ring-act' : 'ring-1 ring-line hover:bg-fill')}><Icon size={size} weight={weight} aria-hidden /></button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="No icon for that" action={<Button look="secondary" onClick={() => { setTyped(''); setGroup('any') }}>Clear search</Button>}>Try a plainer word, such as “box” or “person”.</Empty>
          )}
          {found.length > shown && <div className="mt-5 flex justify-center"><Button look="secondary" onClick={() => setShown(shown + step)}>Show more</Button></div>}
        </section>
        {choice && (
          <section aria-label="Chosen icon" className="order-first lg:sticky lg:top-20 lg:order-none">
            <div className="grid h-52 place-items-center rounded-xl bg-side ring-1 ring-line max-lg:h-36"><choice.Icon size={104} weight={weight} aria-hidden /></div>
            <h2 className="mt-4 text-base font-[560] first-letter:uppercase">{choice.plain}</h2>
            <p className="mt-0.5 mb-4 text-ink-2">{choice.groups.map(sentence).join(', ')}</p>
            <CodeBlock name="Import" code={`import { ${choice.name} } from '@phosphor-icons/react'`} />
            <div className="mt-3"><CodeBlock name="Use" code={`<${choice.name} size={${size}}${weight === 'regular' ? '' : ` weight="${weight}"`} />`} /></div>
          </section>
        )}
      </div>
    </>
  )
}
