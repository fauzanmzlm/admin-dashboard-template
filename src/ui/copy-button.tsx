import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { type MouseEvent, useState } from 'react'
import { Button } from './button'
import { toast, toastBeside } from './toast'

/** A small button beside a value people often paste somewhere else. */
export function CopyButton({ text, name }: { text: string; name: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async (e: MouseEvent<HTMLElement>) => {
    const button = e.currentTarget
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toastBeside(button, 'Copied')
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast('The browser blocked copying', { detail: 'Select the text and copy it by hand.', bad: true })
    }
  }
  return <Button look="quiet" size="small" icon className="-my-1.5 text-ink-3!" aria-label={`Copy ${name}`} onClick={(e) => void copy(e)}>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}</Button>
}
