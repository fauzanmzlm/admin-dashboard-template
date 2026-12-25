import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { toast } from './toast'

export function CopyCode({ code, name }: { code: string; name: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast(tr('The browser blocked copying'), { detail: tr('Select the code and copy it by hand.'), bad: true })
    }
  }
  return (
    <Button look="secondary" size="small" aria-label={copied ? tr('Copied') : tr('Copy code for {name}', { name })} onClick={copy}>
      {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
      {copied ? tr('Copied') : tr('Copy')}
    </Button>
  )
}
