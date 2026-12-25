import { ArrowCounterClockwiseIcon, MoonIcon, ShuffleIcon, SunIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { theme as saved } from '@/theme'
import { contrast, isHex, toHex } from '@/lib/colour'
import { cx } from '@/lib/cx'
import { useSettings } from '@/lib/settings'
import { asFile, corners, css, fonts, greys, moods, spacings, type Theme, tokens } from '@/lib/theme'
import { Alert } from '@/ui/alert'
import { Avatar } from '@/ui/avatar'
import { Badge } from '@/ui/badge'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { CodeBlock } from '@/ui/code-block'
import { fieldBox, TextField } from '@/ui/field'
import { Progress } from '@/ui/progress'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { Tabs } from '@/ui/tabs'
import { toast } from '@/ui/toast'

const ready: { name: string; look: Theme }[] = [
  { name: 'Soft blue', look: { brand: '#2848c2', mood: 'soft', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' } },
  { name: 'Soft green', look: { brand: '#1f6b5c', mood: 'soft', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' } },
  { name: 'Soft purple', look: { brand: '#5c4a9e', mood: 'soft', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' } },
  { name: 'Ink', look: { brand: '#18202f', mood: 'quiet', greys: 'cool', font: 'mona', corners: 'normal', spacing: 'normal' } },
  { name: 'Cobalt', look: { brand: '#1f3fb5', mood: 'quiet', greys: 'cool', font: 'geist', corners: 'small', spacing: 'normal' } },
  { name: 'Moss', look: { brand: '#2f6b4a', mood: 'quiet', greys: 'warm', font: 'figtree', corners: 'round', spacing: 'roomy' } },
  { name: 'Brick', look: { brand: '#a5402a', mood: 'quiet', greys: 'warm', font: 'serif', corners: 'small', spacing: 'normal' } },
  { name: 'Plum', look: { brand: '#74326a', mood: 'quiet', greys: 'plain', font: 'instrument', corners: 'round', spacing: 'normal' } },
  { name: 'Marigold', look: { brand: '#f0b429', mood: 'quiet', greys: 'plain', font: 'hanken', corners: 'square', spacing: 'tight' } },
]
const same = (a: Theme, b: Theme) => (Object.keys(a) as (keyof Theme)[]).every((k) => a[k] === b[k])
const names = <T extends string>(list: Record<T, unknown>, words: (key: T) => string) => (Object.keys(list) as T[]).map((value) => ({ value, label: words(value) }))
const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)] as T

/** The same few parts in light and dark, whatever the page itself is in. */
function Sample({ mode, look }: { mode: 'light' | 'dark'; look: Theme }) {
  const t = tokens(look, mode)
  const ratio = contrast(t.act ?? '', t['on-act'] ?? '')
  const moved = isHex(look.brand) && t.act !== look.brand.toLowerCase()
  const [Icon, name] = mode === 'light' ? [SunIcon, 'Light'] : [MoonIcon, 'Dark']
  const [tab, setTab] = useState('week')
  const [on, setOn] = useState(true)
  const [tell, setTell] = useState(true)
  return (
    <section data-theme={mode} aria-label={`${name} sample`} className="rounded-2xl bg-bg p-5 text-ink ring-1 ring-line sm:p-6">
      <h2 className="flex items-center gap-2"><Icon aria-hidden />{name}</h2>
      <div className="mt-5 flex flex-wrap gap-2"><Button>Send order</Button><Button look="secondary">Save</Button><Button look="quiet">Cancel</Button><Button look="danger">Delete</Button></div>
      <p className="mt-2.5 text-[0.8125rem] text-ink-2">
        Button text is {ratio.toFixed(1)} to 1. It needs 4.5.
        {moved && ` Your colour became ${t.act} here, so people can ${mode === 'light' ? 'see' : 'find'} it on this background.`}
      </p>
      <div className="mt-6"><Tabs label={`Orders, ${mode}`} look="fill" value={tab} onChange={setTab} tabs={[{ value: 'week', label: 'This week' }, { value: 'month', label: 'This month' }]} /></div>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {[['Hotel Brisa', 'Porto', 'Packing'], ['Studio Oduya', 'Lisbon', 'Paid'], ['Atelier Moreau', 'Lyon', 'Late']].map(([who = '', where, state]) => (
          <li key={who} className="flex items-center gap-3 py-2.5"><Avatar name={who} size="small" decorative /><div className="min-w-0 flex-1"><p className="truncate font-[560]">{who}</p><p className="text-[0.8125rem] text-ink-2">{where}</p></div><Badge dot tone={state === 'Late' ? 'bad' : state === 'Paid' ? 'good' : 'plain'}>{state}</Badge></li>
        ))}
      </ul>
      <div className="mt-5 grid gap-4">
        <TextField label="Customer" placeholder="Type a name" />
        <Checkbox checked={tell} onCheckedChange={setTell}>Tell the team</Checkbox>
        <Switch checked={on} onCheckedChange={setOn}>Send a receipt</Switch>
        <Progress label="Packed" value={64} detail="64%" />
        <Alert title="The van leaves at 08:00" tone="warn">Pack the last boxes tonight.</Alert>
      </div>
    </section>
  )
}

export function ThemeMaker() {
  const [settings, set] = useSettings()
  const look = settings.look ?? saved
  const [typed, setTyped] = useState(look.brand)
  useEffect(() => setTyped(look.brand), [look.brand])
  const change = (part: Partial<Theme>) => {
    const next = { ...look, ...part }
    // Back at what the file says, there is nothing left to keep.
    set({ look: same(next, saved) ? undefined : next })
  }
  const changed = !same(look, saved)
  const styles = css(look)

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end gap-3">
        <div className="me-auto">
          <h1>Theme maker</h1>
          <p className="mt-1 max-w-prose text-ink-2">Make the template your own. Every page changes straight away, and only you see it until you save it in the code.</p>
        </div>
        <Button look="secondary" onClick={() => change({ brand: toHex([0.35 + Math.random() * 0.4, 0.06 + Math.random() * 0.12, Math.random() * 360]), mood: any(Object.keys(moods) as Theme['mood'][]), greys: any(Object.keys(greys) as Theme['greys'][]), font: any(Object.keys(fonts) as Theme['font'][]), corners: any(Object.keys(corners) as Theme['corners'][]) })}><ShuffleIcon aria-hidden />Surprise me</Button>
        <Button look="secondary" disabled={!changed} onClick={() => { const before = settings.look; set({ look: undefined }); toast('Back to the saved theme', { undo: () => set({ look: before }) }) }}><ArrowCounterClockwiseIcon aria-hidden />Start over</Button>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-10 xl:grid-cols-[21rem_minmax(0,1fr)]">
        <div className="grid gap-7">
          <div role="group" aria-labelledby="ready">
            <p id="ready" className="mb-2 font-[560]">Start from</p>
            <div className="grid grid-cols-2 gap-2">
              {ready.map((r) => (
                <button key={r.name} type="button" aria-pressed={same(r.look, look)} onClick={() => change(r.look)} className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-start ring-1 ring-line ring-inset hover:bg-fill aria-pressed:ring-2 aria-pressed:ring-act">
                  <i aria-hidden className="size-4 shrink-0 rounded-full" style={{ background: r.look.brand, boxShadow: r.look.mood === 'soft' ? `0 0 0 3px ${tokens(r.look, 'light')['fill-strong']}` : undefined }} />{r.name}
                </button>
              ))}
            </div>
          </div>
          <div role="group" aria-labelledby="brand">
            <p id="brand" className="mb-2 font-[560]">Main colour</p>
            <div className="flex items-start gap-2">
              <label className={cx('relative grid h-10 w-14 shrink-0 cursor-pointer overflow-hidden p-1.5 has-focus-visible:ring-2 has-focus-visible:ring-focus', fieldBox())}>
                <span className="rounded-sm" style={{ background: look.brand }} />
                <input type="color" aria-label="Pick a main colour" value={look.brand} onChange={(e) => change({ brand: e.target.value })} className="absolute inset-0 size-full cursor-pointer opacity-0" />
              </label>
              <TextField
                hideLabel label="Colour code" className="flex-1" value={typed} autoComplete="off" spellCheck={false}
                error={isHex(typed) ? undefined : 'Type a code such as #1f3fb5'}
                onValueChange={(v) => { const code = `#${v.trim().replace(/^#/, '')}`; setTyped(code); if (isHex(code)) change({ brand: code.toLowerCase() }) }}
              />
            </div>
            <p className="mt-2 text-[0.8125rem] text-ink-3">For buttons, ticks and whatever is chosen.</p>
          </div>
          <div>
            <RadioPick label="Colour" look="chips" value={look.mood} onChange={(mood) => change({ mood })} options={names(moods, (k) => moods[k])} />
            <p className="mt-2 text-[0.8125rem] text-ink-3">{look.mood === 'soft' ? 'Pastels for the menu, the page and summary cards, in the hue of your colour.' : 'White and grey. Colour stays with charts and statuses.'}</p>
          </div>
          {look.mood === 'quiet' && <RadioPick label="Greys" look="chips" value={look.greys} onChange={(v) => change({ greys: v })} options={names(greys, (k) => greys[k])} />}
          <Select label="Font" value={look.font} onChange={(font) => change({ font })} options={names(fonts, (k) => fonts[k].name)} />
          <RadioPick label="Corners" look="chips" value={look.corners} onChange={(v) => change({ corners: v })} options={names<Theme['corners']>(corners, capital)} />
          <RadioPick label="Spacing" look="chips" value={look.spacing} onChange={(v) => change({ spacing: v })} options={names<Theme['spacing']>(spacings, capital)} />
        </div>
        <div className="grid min-w-0 gap-10">
          <div className="grid gap-5 lg:grid-cols-2"><Sample mode="light" look={look} /><Sample mode="dark" look={look} /></div>
          <section aria-labelledby="keep" className="min-w-0">
            <h2 id="keep">Keep it</h2>
            <p className="mt-1 mb-4 max-w-prose text-ink-2">Replace everything in <b className="font-[560]">src/theme.ts</b> with this. The whole template follows, for everyone.</p>
            <CodeBlock name="src/theme.ts" code={asFile(look).trim()} />
            <h3 className="mt-8 font-[560]">For another project</h3>
            <p className="mt-1 mb-4 max-w-prose text-ink-2">The same theme as CSS, if you only want the values.</p>
            <CodeBlock name="theme.css" code={styles || '/* This is the standard look, so there is nothing to change. */'} />
          </section>
        </div>
      </div>
    </>
  )
}
