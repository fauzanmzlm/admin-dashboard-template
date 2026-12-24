import { CheckIcon, CopyIcon, EyeIcon, EyeSlashIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { Button } from './button'
import { type FieldLook, TextField } from './field'
import { toast } from './toast'

type Props = Pick<FieldLook, 'size'> & { label: string; value: string; hint?: string; /** Hides the value until someone asks to see it. */ secret?: boolean; className?: string }

/** A link or key that people copy but don't change. */
export function CopyField({ label, value, secret, ...rest }: Props) {
  const [copied, setCopied] = useState(false)
  const [shown, setShown] = useState(!secret)
  const input = useRef<HTMLInputElement>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setShown(true)
      input.current?.select()
      toast('The browser blocked copying', { detail: 'It is selected, so you can copy it by hand.', bad: true })
    }
  }
  return (
    <TextField
      {...rest}
      ref={input}
      readOnly
      dir="ltr"
      label={label}
      value={shown ? value : '•'.repeat(24)}
      onFocus={(e) => shown && e.currentTarget.select()}
      after={
        <span className="-me-2 flex">
          {secret && <Button look="quiet" size="small" icon aria-label={`${shown ? 'Hide' : 'Show'} ${label}`} onClick={() => setShown(!shown)}>{shown ? <EyeSlashIcon aria-hidden /> : <EyeIcon aria-hidden />}</Button>}
          <Button look="quiet" size="small" icon aria-label={copied ? 'Copied' : `Copy ${label}`} onClick={() => void copy()}>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}</Button>
        </span>
      }
    />
  )
}
