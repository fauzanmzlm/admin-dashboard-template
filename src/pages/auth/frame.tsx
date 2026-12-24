import { type ReactNode, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { type TileId, Tile, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { Brand } from '@/shell/shell'
import { Button } from '@/ui/button'
import { authScreens, type AuthSlug } from './list'

const patterns: { tile: TileId; turn: (row: number, col: number) => number }[] = [
  { tile: 'alfama', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
  { tile: 'tejo', turn: (r, c) => (r + c) % 2 },
  { tile: 'forno', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
]

/** Press a tile to turn it. Press the name to lay a different pattern. */
function TileWall({ start = 0 }: { start?: number }) {
  const [which, setWhich] = useState(start)
  const [turns, setTurns] = useState<Record<number, number>>({})
  const pattern = patterns[which % patterns.length] as (typeof patterns)[number]
  const cols = 8
  return (
    <div style={{ background: tiles[pattern.tile].ground }} className="relative min-h-0 overflow-hidden max-lg:h-36 lg:h-dvh">
      <div className="grid w-full grid-cols-8">
        {Array.from({ length: cols * 14 }, (_, i) => (
          <span key={i} aria-hidden onClick={() => setTurns((t) => ({ ...t, [i]: (t[i] ?? 0) + 1 }))} className="-m-[0.5px] block cursor-pointer select-none [&_svg]:transition-transform [&_svg]:duration-300">
            <Tile bare id={pattern.tile} turn={pattern.turn(Math.floor(i / cols), i % cols) + (turns[i] ?? 0)} className="block w-full" />
          </span>
        ))}
      </div>
      <Button
        look="secondary"
        className="absolute end-4 bottom-4"
        onClick={() => {
          setTurns({})
          setWhich(which + 1)
        }}
      >
        Change pattern
      </Button>
    </div>
  )
}

const useCentred = () => useLocation().pathname.endsWith('/centred')

/** Goes to another of these screens, in the same layout. */
export function AuthLink({ to, children }: { to: AuthSlug; children: ReactNode }) {
  return <Link to={`/${to}${useCentred() ? '/centred' : ''}`} className="font-[560] underline underline-offset-3 hover:decoration-2">{children}</Link>
}
export const useAuthPath = () => {
  const centred = useCentred()
  return (slug: AuthSlug) => `/${slug}${centred ? '/centred' : ''}`
}

type Props = {
  title: string
  intro?: ReactNode
  /** A small picture above the title. */
  art?: ReactNode
  children?: ReactNode
  /** The way out, such as a link to sign in. */
  footer?: ReactNode
}

/** Beside a wall of tiles. Add /centred to the address for the plain version. */
export function AuthFrame({ title, intro, art, children, footer }: Props) {
  const { pathname } = useLocation()
  const split = !useCentred()
  const start = authScreens.findIndex((s) => pathname.startsWith(`/${s.slug}`))
  return (
    <main className={cx('min-h-dvh', split ? 'grid grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1' : 'grid place-items-center')}>
      <div className={cx('flex w-full flex-col p-6 sm:p-10', split ? 'max-lg:row-start-2' : 'max-w-md gap-10')}>
        <div className="flex"><Brand /></div>
        <div className={cx('w-full', split && 'my-auto max-w-sm self-center py-8')}>
          {art && <div className="mb-6">{art}</div>}
          <h1>{title}</h1>
          {intro && <p className="mt-1.5 text-ink-2">{intro}</p>}
          {children && <div className="mt-6">{children}</div>}
          {footer && <p className="mt-6 text-ink-2">{footer}</p>}
        </div>
      </div>
      {split && <TileWall start={Math.max(0, start)} />}
    </main>
  )
}
