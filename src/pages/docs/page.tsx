import { CheckIcon, CodeIcon, CopyIcon } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { useLoaderData } from 'react-router'
import { cx } from '@/lib/cx'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import { NotFound } from '../not-found'
import type { Loaded } from './load'
import { snippet } from './snippet'
import type { Bench as BenchType, Values } from './types'

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')

function CopyCode({ code, name }: { code: string; name: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast('The browser blocked copying', { detail: 'Select the code and copy it by hand.', bad: true })
    }
  }
  return (
    <Button look="secondary" size="small" aria-label={copied ? 'Copied' : `Copy code for ${name}`} onClick={copy}>
      {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  )
}

function Code({ code, name }: { code: string; name: string }) {
  return (
    <div className="relative border-t border-line bg-side">
      {/* Focusable, so the keyboard can scroll long lines. */}
      <pre tabIndex={0} aria-label={`Code for ${name}`} dir="ltr" className="max-h-[32rem] overflow-auto p-5 pt-14 font-mono text-[0.8125rem] leading-relaxed -outline-offset-2 sm:pt-5 sm:pe-24">{code}</pre>
      <div className="absolute end-3 top-3">
        <CopyCode code={code} name={name} />
      </div>
    </div>
  )
}

function TryIt({ bench, name }: { bench: BenchType; name: string }) {
  const [values, setValues] = useState<Values>(() => Object.fromEntries(bench.controls.map((c) => [c.name, c.start])))
  const set = (key: string, value: string | boolean) => setValues((v) => ({ ...v, [key]: value }))
  return (
    <section aria-label="Try it" className="mt-6 overflow-hidden rounded-xl ring-1 ring-line">
      <h2 className="sr-only">Try it</h2>
      <div className="grid lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="grid min-h-64 min-w-0 grid-cols-[minmax(0,1fr)] place-items-center p-6">{bench.show(values)}</div>
        <div role="group" aria-label="Settings for this example" className="grid content-start gap-4 border-line bg-side p-5 max-lg:border-t lg:border-s">
          {bench.controls.map((c) =>
            c.kind === 'pick' ? (
              <Select key={c.name} label={c.label} value={String(values[c.name])} onChange={(v) => set(c.name, v)} options={c.options.map((o) => ({ value: o, label: sentence(o) }))} />
            ) : c.kind === 'flag' ? (
              <Switch key={c.name} checked={!!values[c.name]} onCheckedChange={(v) => set(c.name, v)}>{c.label}</Switch>
            ) : (
              <TextField key={c.name} label={c.label} value={String(values[c.name])} onValueChange={(v) => set(c.name, v)} />
            ),
          )}
        </div>
      </div>
      <Code code={bench.code(values)} name={name} />
    </section>
  )
}

function Example({ loaded, example }: { loaded: Loaded; example: Loaded['page']['examples'][number] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const Show = loaded.find(example.show)
  return (
    <section aria-label={example.title} className="mt-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2>{example.title}</h2>
          {example.note && <p className="mt-0.5 max-w-prose text-ink-2">{example.note}</p>}
        </div>
        <Button look="quiet" size="small" aria-expanded={open} aria-controls={id} aria-label={`Code for ${example.title}`} onClick={() => setOpen(!open)}>
          <CodeIcon aria-hidden /> Code
        </Button>
      </div>
      <div className="mt-3 overflow-hidden rounded-xl ring-1 ring-line">
        <div className={cx('p-5 sm:p-6', !example.wide && 'grid min-h-32 grid-cols-[minmax(0,1fr)] place-items-center')}>
          <Show />
        </div>
        <div id={id} hidden={!open}>{open && <Code code={snippet(loaded.source, example.show)} name={example.title} />}</div>
      </div>
    </section>
  )
}

function Body({ loaded }: { loaded: Loaded }) {
  const { entry, page } = loaded
  return (
    <div className="mx-auto max-w-5xl">
      <h1>{entry.name}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">{entry.intro}</p>
      {page.bench && <TryIt bench={page.bench} name={entry.name} />}
      {page.examples.map((e) => <Example key={e.show} loaded={loaded} example={e} />)}
      {page.options && (
        <section aria-label="Options" className="mt-12">
          <h2>Options</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {page.options.map(([name, does, otherwise]) => (
              <div key={name} className="grid gap-x-6 gap-y-0.5 py-3 sm:grid-cols-[11rem_minmax(0,1fr)_minmax(0,14rem)]">
                <dt><code className="text-[0.8125rem] font-[600]">{name}</code></dt>
                <dd>{does}</dd>
                <dd className="text-ink-2">{otherwise && `Without it: ${otherwise}`}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <section aria-label="When to use it" className="mt-12">
        <h2>When to use it</h2>
        <p className="mt-1.5 max-w-prose text-ink-2">{page.when}</p>
      </section>
    </div>
  )
}

export function DocsPage() {
  const loaded = useLoaderData<Loaded | null>()
  return loaded ? <Body key={loaded.entry.slug} loaded={loaded} /> : <NotFound />
}
