import { zodResolver } from '@hookform/resolvers/zod'
import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { Tile, type TileId, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { Brand } from '@/shell/shell'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextField } from '@/ui/field'

const schema = z.object({
  email: z.email('Enter an email address, like ines@azulo.example'),
  password: z.string().min(8, 'Passwords have at least 8 characters'),
})
type Values = z.infer<typeof schema>

function Form() {
  const go = useNavigate()
  const [shown, setShown] = useState(false)
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) })
  // Connect your own sign-in here. The demo accepts any valid entry.
  const submit = handleSubmit(async () => {
    await new Promise((done) => setTimeout(done, 700))
    await go('/')
  })
  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <div>
        <h1>Sign in to Azulo</h1>
        <p className="mt-1.5 text-ink-2">This is a demo. Any email and an 8-character password will do.</p>
      </div>
      <TextField label="Email" type="email" autoComplete="email" error={formState.errors.email?.message} {...register('email')} />
      <TextField
        label="Password"
        type={shown ? 'text' : 'password'}
        autoComplete="current-password"
        error={formState.errors.password?.message}
        {...register('password')}
        after={
          <button type="button" aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)} className="-me-2 grid size-9 place-items-center rounded-md hover:text-ink">
            {shown ? <EyeSlashIcon size={18} aria-hidden /> : <EyeIcon size={18} aria-hidden />}
          </button>
        }
      />
      <Checkbox defaultChecked>Keep me signed in</Checkbox>
      <Button type="submit" size="large" busy={formState.isSubmitting}>Sign in</Button>
    </form>
  )
}

const patterns: { tile: TileId; turn: (row: number, col: number) => number }[] = [
  { tile: 'alfama', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
  { tile: 'tejo', turn: (r, c) => (r + c) % 2 },
  { tile: 'forno', turn: (r, c) => (r % 2 ? 3 - (c % 2) : c % 2) },
]

/** Press a tile to turn it. Press the name to lay a different pattern. */
function TileWall() {
  const [which, setWhich] = useState(0)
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

export function SignIn({ split }: { split?: boolean }) {
  return (
    <main className={cx('min-h-dvh', split ? 'grid grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-1' : 'grid place-items-center')}>
      <div className={cx('flex w-full flex-col p-6 sm:p-10', split ? 'max-lg:row-start-2' : 'max-w-md gap-10')}>
        <Brand />
        <div className={cx('w-full', split && 'my-auto max-w-sm self-center py-8')}>
          <Form />
        </div>
      </div>
      {split && <TileWall />}
    </main>
  )
}

export const SignInSplit = () => <SignIn split />
