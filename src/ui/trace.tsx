import { CheckIcon, CopyIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { shortDate } from '@/lib/dates'
import { time, tr } from '@/lib/i18n'
import { Button } from './button'
import { toast } from './toast'

/** What support needs to find a problem: the error number, when it happened, and your server's reference if it sent one. */
export function Trace({ code, reference }: { code: number; reference?: string }) {
  const [at] = useState(() => new Date())
  const [copied, setCopied] = useState(false)
  const two = (n: number) => String(n).padStart(2, '0')
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`
  const start = `${tr('Error {code}', { code })}, ${shortDate(day)}, ${time(`${two(at.getHours())}:${two(at.getMinutes())}`)}`
  const end = reference && tr('reference {reference}', { reference })
  const words = end ? `${start}, ${end}` : start
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${words}\n${location.href}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      toast(tr('The browser blocked copying'), { detail: tr('Select the line and copy it by hand.'), bad: true })
    }
  }
  return (
    <p className="mt-4 flex items-center justify-center gap-1 text-[0.8125rem] text-ink-2">
      <span className="select-all">{start}{end && <>, <span className="whitespace-nowrap">{end}</span></>}</span>
      <Button look="quiet" size="small" icon aria-label={copied ? tr('Copied') : tr('Copy the details for support')} onClick={() => void copy()}>{copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}</Button>
    </p>
  )
}
