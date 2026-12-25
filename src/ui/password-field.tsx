import { CheckIcon, EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { type ComponentProps, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { TextField } from './field'

export function PasswordField(props: Omit<ComponentProps<typeof TextField>, 'type' | 'after'>) {
  const [shown, setShown] = useState(false)
  return (
    <TextField
      {...props}
      type={shown ? 'text' : 'password'}
      spellCheck={false}
      after={<Button look="quiet" size="small" icon className="-me-2" aria-label={shown ? tr('Hide password') : tr('Show password')} onClick={() => setShown(!shown)}>{shown ? <EyeSlashIcon aria-hidden /> : <EyeIcon aria-hidden />}</Button>}
    />
  )
}

export const passwordRules: [words: string, met: (typed: string) => boolean][] = [
  [tr('At least 10 characters'), (p) => p.length >= 10],
  [tr('A number or a symbol'), (p) => /[^\p{L}\s]/u.test(p)],
]
export const goodPassword = (typed: string) => passwordRules.every(([, met]) => met(typed))

/** Shows the rules from the start, and ticks them off while someone types. */
export function PasswordRules({ typed }: { typed: string }) {
  return (
    <ul aria-label={tr('Password rules')} className="grid gap-1 text-[0.8125rem]">
      {passwordRules.map(([words, met]) => {
        const done = met(typed)
        return (
          <li key={words} className={cx('flex items-center gap-2', done ? 'text-good' : 'text-ink-2')}>
            <span aria-hidden className="grid size-4 place-items-center">{done ? <CheckIcon weight="bold" className="size-3.5" /> : <i className="size-1.5 rounded-full bg-edge" />}</span>
            {words}
            <span className="sr-only">{done ? tr(', done') : tr(', not yet')}</span>
          </li>
        )
      })}
    </ul>
  )
}
