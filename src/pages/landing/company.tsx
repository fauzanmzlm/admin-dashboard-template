import { useState } from 'react'
import { Floor, turnAt } from '@/demo/floor'
import { Tile, type TileId, tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'
import { TextArea, TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { toast } from '@/ui/toast'
import { big, LandingFrame, wide } from './frame'
import { KilnDay } from './kiln-day'
import { Room } from './rooms'

const COLS = 18

/** A real floor to play with. Press a tile and it turns. */
function OpeningFloor() {
  const [tile, setTile] = useState<TileId>('alfama')
  const [turns, setTurns] = useState<Record<number, number>>({})
  return (
    <>
      <div className="relative h-[42vh] min-h-64 overflow-hidden" style={{ background: tiles[tile].ground }}>
        <div className="absolute start-0 top-0 grid w-[72rem] min-w-full grid-cols-18">
          {Array.from({ length: COLS * 10 }, (_, i) => (
            <span key={i} aria-hidden onClick={() => setTurns((t) => ({ ...t, [i]: (t[i] ?? 0) + 1 }))} className="-m-[0.5px] block cursor-pointer select-none [&_svg]:transition-transform [&_svg]:duration-300">
              <Tile bare id={tile} turn={turnAt(tile, Math.floor(i / COLS), i % COLS) + (turns[i] ?? 0)} className="block w-full" />
            </span>
          ))}
        </div>
      </div>
      <div className={cx(wide, 'grid gap-8 pt-8 pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end')}>
        <div>
          <h1 className="text-[2.5rem] leading-[1.04] font-[520] tracking-[-0.035em] sm:text-6xl lg:text-7xl">{tr('Tiles made by hand in Porto since 1987')}</h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#samples" className="inline-flex h-11 items-center rounded-lg bg-act px-5 font-[560] text-on-act hover:bg-act-hover">{tr('Ask for free samples')}</a>
            <LinkButton to="/landing/shop" look="secondary" size="large">{tr('Go to the shop')}</LinkButton>
          </div>
        </div>
        <div>
          <RadioPick
            label={tr('Lay another floor')}
            look="chips"
            value={tile}
            onChange={(t) => { setTile(t); setTurns({}) }}
            options={tileIds.filter((t) => t !== 'plain').map((id) => ({ value: id, label: tiles[id].name }))}
          />
          <p className="mt-3 text-ink-2">{tiles[tile].turns ? tr('Press any tile to turn it.') : tr('This one looks the same whichever way it lies.')}</p>
        </div>
      </div>
    </>
  )
}

function Samples() {
  const [picked, setPicked] = useState<TileId[]>(['rossio'])
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [tried, setTried] = useState(false)
  const emailError = tried && !/^\S+@\S+\.\S+$/.test(email) ? tr('Type an email address, like ana@example.com.') : undefined
  const addressError = tried && address.trim().length < 8 ? tr('Type the street, postcode and town.') : undefined
  const flip = (id: TileId) => setPicked((all) => (all.includes(id) ? all.filter((t) => t !== id) : [...all, id]))
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (!picked.length || !/^\S+@\S+\.\S+$/.test(email) || address.trim().length < 8) return
        toast(tr('{n} {x} on the way', { n: picked.length, x: picked.length === 1 ? tr('sample is') : tr('samples are') }))
        setTried(false)
        setAddress('')
        setEmail('')
      }}
      className="grid gap-5"
    >
      <fieldset>
        <legend className="mb-2 font-[560]">{tr('Choose up to three')}</legend>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-3">
          {tileIds.map((id) => {
            const on = picked.includes(id)
            return (
              <button key={id} type="button" aria-pressed={on} disabled={!on && picked.length === 3} onClick={() => flip(id)} className="group rounded-xl p-1.5 text-start text-[0.8125rem] outline-offset-0 aria-pressed:ring-2 aria-pressed:ring-act disabled:opacity-45">
                <Tile id={id} className="block w-full rounded-lg" />
                <span className="mt-1.5 block px-0.5">{tiles[id].name}</span>
              </button>
            )
          })}
        </div>
        {tried && !picked.length && <p role="alert" className="mt-2 text-bad">{tr('Choose at least one tile.')}</p>}
      </fieldset>
      <TextField label={tr('Email')} type="email" autoComplete="email" value={email} onValueChange={setEmail} error={emailError} />
      <TextArea label={tr('Where should we send them?')} autoComplete="street-address" value={address} onChange={setAddress} error={addressError} />
      <Button type="submit" size="large" className="justify-self-start">{tr('Send my samples')}</Button>
    </form>
  )
}

const places = [
  { room: 'lobby', name: tr('Hotel Brisa, Porto'), words: tr('2,900 Rossio rings across the lobby and up the stairs.') },
  { room: 'bakery', name: tr('Nordhavn Bakery, Aarhus'), words: tr('Belem stars behind the counter, easy to wipe down.') },
  { room: 'pool', name: tr('Lagoa pool house, Braga'), words: tr('Tejo leaf under water, fired hot enough to stay there.') },
] as const

export function CompanyLanding() {
  return (
    <LandingFrame page="company" links={[{ id: 'kiln', label: tr('In the kiln') }, { id: 'places', label: tr('Places') }, { id: 'visit', label: tr('Visit') }]} actions={<LinkButton to="/landing/shop">{tr('Shop')}</LinkButton>}>
      <OpeningFloor />

      <section id="kiln" className={cx(wide, 'scroll-mt-16 py-16 sm:py-24')}>
        <h2 className={big}>{tr('Nobody knows the colour until the kiln opens')}</h2>
        <p className="mt-3 mb-12 max-w-xl text-lg leading-snug text-ink-2">{tr('Glaze is dull when it goes in. Drag through a firing to see what happens behind the door.')}</p>
        <KilnDay />
      </section>

      <section id="places" className={cx(wide, 'scroll-mt-16 py-16 sm:py-24')}>
        <h2 className={big}>{tr('Under feet, behind ovens, below water')}</h2>
        <ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {places.map((p, i) => (
            <li key={p.name} className={i === 0 ? 'md:col-span-2' : ''}>
              <Room name={p.room} className={i === 0 ? 'aspect-4/3 md:aspect-21/9' : 'aspect-4/3'} />
              <h3 className="mt-4 text-lg font-[560]">{p.name}</h3>
              <p className="text-ink-2">{p.words}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="visit" className={cx(wide, 'grid scroll-mt-16 gap-14 py-16 sm:py-24 lg:grid-cols-2 lg:gap-20')}>
        <div>
          <h2 className={big}>{tr('Come and see it made')}</h2>
          <p className="mt-3 max-w-md text-lg leading-snug text-ink-2">{tr('Teresa shows the workshop every Saturday at 11:00. It takes an hour, costs nothing, and you glaze a tile to keep.')}</p>
          <dl className="mt-8 grid max-w-md grid-cols-[auto_1fr] gap-x-8 gap-y-3 border-t border-line pt-6">
            <dt className="text-ink-2">{tr('Monday to Friday')}</dt><dd>{tr('09:00 to 17:00')}</dd>
            <dt className="text-ink-2">{tr('Saturday')}</dt><dd>{tr('10:00 to 13:00')}</dd>
            <dt className="text-ink-2">{tr('Where')}</dt><dd>{tr('Rua do Forno 18, 4000 Porto')}</dd>
          </dl>
          <Floor tile="tejo" cols={8} rows={3} className="mt-10 w-full rounded-2xl max-lg:hidden" />
        </div>
        <div id="samples" className="scroll-mt-24 rounded-2xl p-6 ring-1 ring-line soft:bg-panel sm:p-8">
          <h2 className="text-2xl font-[520] tracking-[-0.02em]">{tr('Hold one first')}</h2>
          <p className="mt-1 mb-6 text-ink-2">{tr('Samples are free, and arrive in about three days.')}</p>
          <Samples />
        </div>
      </section>
    </LandingFrame>
  )
}
