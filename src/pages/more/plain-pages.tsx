import { type FormEvent, type ReactNode, useEffect, useState } from 'react'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button, LinkButton } from '@/ui/button'
import { TextField } from '@/ui/field'
import { toast } from '@/ui/toast'
import { Trace } from '@/ui/trace'
import { WaitButton } from '@/ui/wait-button'
import { useOnline } from '@/lib/online'

/** A small wall that shows what went wrong. `cell` can swap any of the nine tiles. */
function Wall({ id, turn = () => 0, cell }: { id: TileId; turn?: (i: number) => number; cell?: (i: number) => ReactNode }) {
  return (
    <div aria-hidden className="mb-5 grid grid-cols-3" style={{ background: tiles[id].ground }}>
      {Array.from({ length: 9 }, (_, i) => <span key={i} className="size-16">{cell?.(i) || <Tile bare id={id} size={64} turn={turn(i)} />}</span>)}
    </div>
  )
}

function Plain({ art, title, children, actions, code, reference }: { art: ReactNode; title: string; children: ReactNode; actions?: ReactNode; /** The error number, for support. */ code?: number; reference?: string }) {
  return (
    <main className="grid min-h-dvh place-content-center justify-items-center gap-3 p-6 text-center">
      {art}
      <h1>{title}</h1>
      <div className="max-w-sm text-ink-2">{children}</div>
      {actions && <div className="mt-3 flex flex-wrap justify-center gap-2">{actions}</div>}
      {code && <Trace code={code} reference={reference} />}
    </main>
  )
}

const curve = (i: number) => (i % 3) % 2

export function NotFound() {
  return (
    <Plain code={404} art={<Wall id="kinta" turn={curve} cell={(i) => i === 4 && <span className="block size-16 bg-fill" />} />} title={tr('This page isn\'t here')} actions={<LinkButton to="/">{tr('Go to the dashboard')}</LinkButton>}>
      {tr('The link may be old, or the address may have a typo.')}
    </Plain>
  )
}

export function NoAccess() {
  return (
    <Plain
      code={403}
      art={<Wall id="telaga" cell={(i) => i === 4 && <span className="grid size-16 place-items-center" style={{ background: tiles.telaga.ground }}><span className="size-7 rounded-full bg-ink" /></span>} />}
      title={tr('You can\'t open this page')}
      actions={<><Button onClick={() => toast(tr('We asked Aisyah Rahman'))}>{tr('Ask for access')}</Button><LinkButton look="secondary" to="/">{tr('Go to the dashboard')}</LinkButton></>}
    >
      {tr('Only owners and managers can see prices. Aisyah Rahman can change what you see.')}
    </Plain>
  )
}

export function Broken() {
  return (
    <Plain
      code={500}
      reference="7F3A-21C8"
      art={<Wall id="senja" turn={(i) => (i % 2 ? 1 : 0)} cell={(i) => i === 5 && <span className="relative z-1 block size-16 translate-x-3 translate-y-4 rotate-12 shadow-pop" style={{ background: tiles.senja.ground }}><Tile bare id="senja" size={64} turn={1} /></span>} />}
      title={tr('Something broke on our side')}
      actions={<><Button onClick={() => location.reload()}>{tr('Try again')}</Button><LinkButton look="secondary" to="/help">{tr('Get help')}</LinkButton></>}
    >
      {tr('Your work is saved. We\'ve been told, and it usually takes a few minutes. If you write to us, send the line below too.')}
    </Plain>
  )
}

export function Maintenance() {
  return (
    <Plain code={503} art={<Wall id="sireh" turn={(i) => (Math.floor(i / 3) + i) % 2} cell={(i) => i < 4 && <span className="block size-16 bg-bg p-px"><span className="block size-full bg-fill" /></span>} />} title={tr('We\'re laying new tiles')} actions={<Button look="secondary" onClick={() => location.reload()}>{tr('Check again')}</Button>}>
      {tr('Metadata is closed for work until 06:00, Ipoh time. Your kilns keep firing, and their data will show up here afterwards.')}
    </Plain>
  )
}

/** For old invites, password links and shared files. */
export function LinkExpired() {
  const [sent, setSent] = useState(false)
  return (
    <Plain
      code={410}
      art={<Wall id="kenanga" cell={(i) => <span className={cx('block size-16', i > 3 && 'opacity-45', i > 6 && 'opacity-15')} style={{ background: tiles.kenanga.ground }}><Tile bare id="kenanga" size={64} /></span>} />}
      title={tr('This link has expired')}
      actions={<><Button disabled={sent} onClick={() => { setSent(true); toast(tr('We asked for a new link'), { detail: tr('It comes by email in a few minutes.') }) }}>{sent ? tr('New link on its way') : tr('Ask for a new link')}</Button><LinkButton look="secondary" to="/sign-in">{tr('Go to sign in')}</LinkButton></>}
    >
      {tr('Invites and password links work for 7 days, to keep accounts safe. Someone may also have used it already.')}
    </Plain>
  )
}

/** For someone who tried too often. The button waits as long as your server asks. */
export function TooMany() {
  const [round, setRound] = useState(0)
  return (
    <Plain
      code={429}
      art={<Wall id="telaga" cell={(i) => i % 2 === 1 && <span className="grid size-16 grid-cols-2" style={{ background: tiles.telaga.ground }}>{[0, 1, 2, 3].map((n) => <Tile key={n} bare id="telaga" size={32} />)}</span>} />}
      title={tr('That was a lot of tries')}
      actions={<><WaitButton key={round} seconds={30} onClick={() => setRound(round + 1)}>{tr('Try again')}</WaitButton><LinkButton look="secondary" to="/help">{tr('Get help')}</LinkButton></>}
    >
      {tr('Wait a moment, then try again. Nothing is lost, and your account is fine.')}
    </Plain>
  )
}

/** For when the app can't start without a connection. */
export function Offline() {
  const online = useOnline()
  const [cut] = useState(!online)
  // It opens by itself when the connection comes back.
  useEffect(() => {
    if (cut && online) location.reload()
  }, [cut, online])
  return (
    <Plain art={<Wall id="kinta" turn={curve} cell={(i) => (i % 3 === 1 ? <span className="block size-16 bg-bg" /> : null)} />} title={tr('No internet connection')} actions={<Button onClick={() => location.reload()}>{tr('Try again')}</Button>}>
      {tr('Check your Wi-Fi or cable. This page opens by itself when the connection is back.')}
    </Plain>
  )
}

const opens = new Date('2027-02-01T09:00:00Z').getTime()
export function ComingSoon() {
  const [now, setNow] = useState(() => Date.now())
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [done, setDone] = useState(false)
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [])
  const left = Math.max(0, Math.floor((opens - now) / 1000))
  const parts: [number, string][] = [[Math.floor(left / 86400), tr('days')], [Math.floor(left / 3600) % 24, tr('hours')], [Math.floor(left / 60) % 60, tr('minutes')], [left % 60, tr('seconds')]]
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError(tr('Enter an email address, like aisyah@metadata.example'))
    setDone(true)
  }
  return (
    <Plain art={<Wall id="kenanga" cell={(i) => i % 2 === 1 && <span className="block size-16" style={{ background: tiles.telaga.ground }} />} />} title={tr('The Kuala Lumpur shop opens on 1 February')}>
      <dl className="mx-auto mt-3 grid max-w-xs grid-cols-4">
        {parts.map(([n, name]) => <div key={name} className="flex flex-col-reverse"><dt className="text-[0.8125rem]">{name}</dt><dd className="text-3xl font-[520] tracking-tight text-ink">{n}</dd></div>)}
      </dl>
      {done ? (
        <p role="status" className="mt-8 text-ink">{tr('Thank you. We\'ll write once, on the day.')}</p>
      ) : (
        <form noValidate onSubmit={submit} className="mt-8 flex items-start gap-2 text-start">
          <TextField className="flex-1" hideLabel label={tr('Email')} type="email" autoComplete="email" placeholder={tr('Your email')} error={error} value={email} onValueChange={(v) => { setEmail(v); setError(undefined) }} />
          <Button type="submit" className="h-10">{tr('Tell me')}</Button>
        </form>
      )}
    </Plain>
  )
}

export function Blank() {
  return (
    <>
      <h1>{tr('Blank page')}</h1>
      <p className="mt-1.5 max-w-prose text-ink-2">{tr('Start here. Copy this file, add a line to')} <code>src/routes.tsx</code>{tr(', and one to')} <code>src/shell/nav.ts</code> {tr('to put it in the menu.')}</p>
      <div className={cx('mt-6 grid min-h-96 place-items-center rounded-xl border border-dashed border-edge text-ink-2')}>{tr('Your content')}</div>
    </>
  )
}
