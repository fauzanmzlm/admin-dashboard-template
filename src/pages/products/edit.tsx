import { WarningCircleIcon } from '@phosphor-icons/react'
import { type FormEvent, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { slug } from '@/demo/customers'
import { today } from '@/demo/data'
import { colours, Pattern } from '@/demo/pattern'
import { change, type Photo, type Place, places, type Product, products, sizeFacts, type SizeName, sizeNames, type State } from '@/demo/products'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { price } from '@/lib/format'
import { currencySign, tr } from '@/lib/i18n'
import { amount } from '@/lib/masks'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { MaskedField, TextArea, TextField } from '@/ui/field'
import { useLeaveGuard } from '@/ui/leave-guard'
import { FileDrop } from '@/ui/file-drop'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'
import { freeId } from './parts'

type Row = { on: boolean; code: string; price: string; stock: string; low: string }
type Draft = { name: string; about: string; shape: TileId; ground: string; ink: string; places: Place[]; photos: Photo[]; sizes: Record<SizeName, Row> }

const digits = (typed: string) => typed.replace(/\D/g, '').slice(0, 6)
const draftOf = (p?: Product): Draft => ({
  name: p?.name ?? '', about: p?.about ?? '', shape: p?.shape ?? 'alfama', ground: p?.ground ?? '#F6F5EF', ink: p?.ink ?? '#1F3FB5', places: p?.places ?? [], photos: p?.photos ?? [],
  sizes: Object.fromEntries(sizeNames.map((n) => {
    const s = p?.sizes.find((x) => x.name === n)
    return [n, { on: s ? true : !p && n === '14 cm', code: s?.code ?? '', price: s ? s.price.toFixed(2) : '', stock: String(s?.stock ?? 0), low: String(s?.low ?? 100) }]
  })) as Record<SizeName, Row>,
})

function Form({ product }: { product?: Product }) {
  const go = useNavigate()
  const [first] = useState(() => draftOf(product))
  const [d, setD] = useState(first)
  const [tried, setTried] = useState(false)
  const box = useRef<HTMLFormElement>(null)
  const { guard, letGo } = useLeaveGuard(d !== first)
  const set = (part: Partial<Draft>) => setD((now) => ({ ...now, ...part }))
  const setSize = (n: SizeName, part: Partial<Row>) => setD((now) => ({ ...now, sizes: { ...now.sizes, [n]: { ...now.sizes[n], ...part } } }))
  const on = sizeNames.filter((n) => d.sizes[n].on)
  const cost = (n: SizeName) => Number(d.sizes[n].price.replaceAll(',', ''))
  const wrong = {
    name: slug(d.name) ? undefined : tr('Give it a name.'),
    sizes: on.length ? undefined : tr('Turn on at least one size.'),
    price: (n: SizeName) => (d.sizes[n].on && !cost(n) ? tr('Type a price.') : undefined),
  }
  const back = product ? `/products/${product.id}` : '/products'

  const save = (state: State) => {
    setTried(true)
    // A draft only needs a name. The rest can wait.
    if (wrong.name || wrong.sizes || (state === 'On sale' && on.some(wrong.price))) {
      requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[aria-invalid=true], [data-wrong]')?.focus())
      return
    }
    const id = product?.id ?? freeId(slug(d.name))
    const next: Product = {
      id, state, name: d.name.trim(), about: d.about.trim(), shape: d.shape, ground: d.ground, ink: d.ink, places: d.places, photos: d.photos, added: product?.added ?? today,
      sizes: on.map((n) => ({ name: n, code: d.sizes[n].code.trim() || `${slug(d.name).slice(0, 7)}-${n.slice(0, 2)}`.toUpperCase(), price: cost(n), stock: Number(d.sizes[n].stock), low: Number(d.sizes[n].low) })),
    }
    const undo = change((all) => (product ? all.map((p) => (p.id === id ? next : p)) : [next, ...all]))
    letGo()
    void go(`/products/${id}`)
    toast(product ? tr('{name} saved', { name: next.name }) : tr('{name} added', { name: next.name }), product ? { undo } : {})
  }
  const submit = (e: FormEvent) => { e.preventDefault(); save(product && product.state === 'Hidden' ? 'Hidden' : 'On sale') }

  return (
    <>
      <Breadcrumb items={[{ label: tr('Products'), to: '/products' }, ...(product ? [{ label: product.name, to: back }, { label: tr('Change') }] : [{ label: tr('New') }])]} />
      <form ref={box} noValidate onSubmit={submit}>
        <div className="mt-4 mb-8 flex flex-wrap items-center gap-2">
          <h1 className="me-auto">{product ? tr('Change {name}', { name: product.name }) : tr('Add product')}</h1>
          <LinkButton look="quiet" to={back}>{tr('Cancel')}</LinkButton>
          {(!product || product.state === 'Draft') && <Button look="secondary" onClick={() => save('Draft')}>{tr('Save as draft')}</Button>}
          <Button type="submit">{product && product.state !== 'Draft' ? tr('Save') : tr('Put on sale')}</Button>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid gap-10">
            <section aria-labelledby="what" className="grid gap-4">
              <h2 id="what">{tr('What it is')}</h2>
              <TextField label={tr('Name')} placeholder={tr('Alfama arc, cobalt')} autoComplete="off" className="max-w-md" value={d.name} onValueChange={(name) => set({ name })} error={tried ? wrong.name : undefined} />
              <TextArea label={tr('A line or two about it')} className="max-w-prose" rows={2} limit={160} value={d.about} onChange={(about) => set({ about })} />
              <fieldset><legend className="mb-2 font-[560]">{tr('Good for')}</legend><div className="flex flex-wrap gap-x-6 gap-y-2">{places.map((w) => <Checkbox key={w} checked={d.places.includes(w)} onCheckedChange={(yes) => set({ places: places.filter((x) => (x === w ? yes : d.places.includes(x))) })}>{w}</Checkbox>)}</div></fieldset>
            </section>
            <section aria-labelledby="look" className="grid gap-5">
              <h2 id="look">{tr('How it looks')}</h2>
              <div className="[&_[role=radiogroup]]:grid-cols-2 sm:[&_[role=radiogroup]]:grid-cols-3"><RadioPick label={tr('Pattern')} value={d.shape} onChange={(shape) => set({ shape })} options={tileIds.map((id) => ({ value: id, label: tiles[id].name, art: <Tile id={id} size={28} className="shrink-0 rounded-sm" /> }))} /></div>
              <div className="flex flex-wrap gap-x-12 gap-y-5">
                <RadioPick label={tr('Background')} look="swatches" value={d.ground} onChange={(ground) => set({ ground })} options={colours.map((c) => ({ ...c, colour: c.value }))} />
                {d.shape !== 'plain' && <RadioPick label={tr('Glaze')} look="swatches" value={d.ink} onChange={(ink) => set({ ink })} options={colours.map((c) => ({ ...c, colour: c.value }))} />}
              </div>
              {d.shape !== 'plain' && d.ink === d.ground && <p className="text-warn">{tr('The pattern can\'t be seen, because both colours are the same.')}</p>}
              {/* Give it `send` to upload each photo as it is added. */}
              <FileDrop
                look="grid" anywhere many most={6} label={tr('Photos')} hint={tr('The first one is the cover, and you can drag them into order. Without photos, the drawing is used.')} types={['.jpg', '.jpeg', '.png', '.webp', '.svg']} limit={10} className="max-w-xl"
                saved={d.photos.map((p) => ({ id: p.src, name: p.name, picture: p.src }))}
                onChange={(all) => set({ photos: all.flatMap((f) => (f.picture ? [{ src: f.picture, name: f.name }] : [])) })}
              />
            </section>
            <section aria-labelledby="sizes">
              <h2 id="sizes">{tr('Sizes and prices')}</h2>
              {tried && wrong.sizes && <p tabIndex={-1} data-wrong className="mt-2 flex items-center gap-1.5 text-[0.8125rem] text-bad"><WarningCircleIcon weight="fill" aria-hidden />{wrong.sizes}</p>}
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {sizeNames.map((n) => {
                  const s = d.sizes[n]
                  return (
                    <li key={n} className="grid items-start gap-x-4 gap-y-3 py-4 sm:grid-cols-[7rem_minmax(0,1fr)]">
                      <div className="flex min-h-10 items-center"><Checkbox checked={s.on} onCheckedChange={(yes) => setSize(n, { on: yes })}><span className="font-[560]">{n}</span></Checkbox></div>
                      {s.on ? (
                        <div role="group" aria-label={n} className="grid grid-cols-2 items-start gap-3 md:grid-cols-4">
                          <MaskedField label={tr('Price each')} inputMode="decimal" tidy={amount} before={currencySign} value={s.price} onChange={(v) => setSize(n, { price: v })} error={tried ? wrong.price(n) : undefined} />
                          <TextField label={tr('In stock')} inputMode="numeric" value={s.stock} onValueChange={(v) => setSize(n, { stock: digits(v) })} hint={tr('{box} in a box', { box: sizeFacts[n].box })} />
                          <TextField label={tr('Warn me under')} inputMode="numeric" value={s.low} onValueChange={(v) => setSize(n, { low: digits(v) })} />
                          <TextField label={tr('Code')} placeholder={tr('Made for you')} autoComplete="off" value={s.code} onValueChange={(v) => setSize(n, { code: v.toUpperCase() })} />
                        </div>
                      ) : <p className="flex min-h-10 items-center text-ink-3 max-sm:hidden">{tr('Not made in this size')}</p>}
                    </li>
                  )
                })}
              </ul>
            </section>
          </div>
          <aside aria-label={tr('Preview')} className="xl:sticky xl:top-20 max-xl:-order-1 max-xl:max-w-72">
            <Pattern shape={d.shape} ground={d.ground} ink={d.ink} cols={6} rows={6} label={tr('Preview of {name}', { name: d.name || tr('the new tile') })} className="block aspect-square w-full rounded-2xl ring-1 ring-line" />
            <p className="mt-3 font-[560]">{d.name || tr('No name yet')}</p>
            <p className="text-ink-2">{on.some((n) => cost(n)) ? (on.length > 1 ? tr('from {x}', { x: price(Math.min(...on.map(cost).filter(Boolean))) }) : price(Math.min(...on.map(cost).filter(Boolean)))) : tr('No price yet')}</p>
          </aside>
        </div>
      </form>
      {guard}
    </>
  )
}

export function ProductEdit() {
  const { id } = useParams()
  const product = products.use().find((p) => p.id === id)
  if (id && !product) return <><h1>{tr('Product not found')}</h1><Empty title={tr('There is no tile at this address')} action={<LinkButton to="/products" look="secondary">{tr('See all products')}</LinkButton>}>{tr('It may have been deleted, or the link is wrong.')}</Empty></>
  return <Form key={id ?? 'new'} product={product} />
}
