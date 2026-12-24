import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { Button } from '@/ui/button'
import { TextField } from '@/ui/field'
import { Select } from '@/ui/select'
import { Switch } from '@/ui/switch'
import { toast } from '@/ui/toast'
import { NotFound } from '../not-found'
import { demos, type Values } from './demos'
import { components, type Slug } from './list'

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')

function Bench({ slug }: { slug: Slug }) {
  const demo = demos[slug]
  const [values, setValues] = useState<Values>(() => Object.fromEntries(demo.controls.map((c) => [c.name, c.start])))
  const [copied, setCopied] = useState(false)
  const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }))
  const code = demo.code(values)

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
    <div className="mt-6 overflow-hidden rounded-xl ring-1 ring-line">
      <div className={demo.controls.length ? 'grid lg:grid-cols-[minmax(0,1fr)_18rem]' : undefined}>
        <div className="grid min-h-72 place-items-center p-6">{demo.show(values)}</div>
        {demo.controls.length > 0 && (
          <div role="group" aria-label="Try it" className="grid content-start gap-4 bg-side p-5 max-lg:border-t lg:border-s border-line">
            {demo.controls.map((c) =>
              c.kind === 'pick' ? (
                <Select key={c.name} label={c.label} value={String(values[c.name])} onChange={(v) => set(c.name, v)} options={c.options.map((o) => ({ value: o, label: sentence(o) }))} />
              ) : c.kind === 'flag' ? (
                <Switch key={c.name} checked={!!values[c.name]} onCheckedChange={(v) => set(c.name, v)}>{c.label}</Switch>
              ) : (
                <TextField key={c.name} label={c.label} value={String(values[c.name])} onValueChange={(v) => set(c.name, v)} />
              ),
            )}
          </div>
        )}
      </div>
      <div className="relative border-t border-line bg-side">
        {/* Focusable, so the keyboard can scroll long lines. */}
        <pre tabIndex={0} aria-label="Code" dir="ltr" className="overflow-x-auto p-5 pt-14 font-mono text-[0.8125rem] leading-relaxed sm:pe-24 sm:pt-5 -outline-offset-2">{code}</pre>
        <Button look="secondary" size="small" className="absolute end-3 top-3" onClick={copy}>
          {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  )
}

export function ComponentPage() {
  const { slug } = useParams()
  const found = components.find((c) => c.slug === slug)
  if (!found) return <NotFound />
  return (
    <div className="max-w-5xl">
      <h1>{found.name}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">{found.intro}</p>
      <Bench key={found.slug} slug={found.slug} />
    </div>
  )
}
