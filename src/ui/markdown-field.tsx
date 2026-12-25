import { Field } from '@base-ui/react/field'
import { CodeIcon, EyeIcon, LinkIcon, ListBulletsIcon, ListChecksIcon, ListNumbersIcon, QuotesIcon, TextBIcon, TextHIcon, TextItalicIcon } from '@phosphor-icons/react'
import { type KeyboardEvent, type ReactNode, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { linesAround, typeIn } from '@/lib/typing'
import { Button } from './button'
import { FieldFrame, type FieldLook, fieldBox } from './field'
import { Markdown } from './markdown'

type Props = Omit<FieldLook, 'size'> & {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

const starts = /^(\s*)(#{1,6} |> |[-*+] \[[ xX]\] |[-*+] |\d+[.)] )?/

/** Writing in Markdown, with buttons for people who don't know the signs, and a look at the result. */
export function MarkdownField({ label, value, onChange, placeholder, rows = 6, ...frame }: Props) {
  const [preview, setPreview] = useState(false)
  const box = useRef<HTMLTextAreaElement>(null)
  const { error, disabled, good } = frame

  /** Puts signs around the selected words, or takes them away. */
  const wrap = (sign: string, end = sign, empty = 'text') => {
    const f = box.current
    if (!f) return
    const { selectionStart: a, selectionEnd: b } = f
    const inside = value.slice(a, b)
    if (value.slice(a - sign.length, a) === sign && value.slice(b, b + end.length) === end) {
      typeIn(f, inside, a - sign.length, b + end.length)
      f.setSelectionRange(a - sign.length, b - sign.length)
      return
    }
    typeIn(f, `${sign}${inside || empty}${end}`)
    f.setSelectionRange(a + sign.length, a + sign.length + (inside || empty).length)
  }
  /** Starts each selected line with a sign, or takes it away when they all have it. */
  const start = (sign: (n: number) => string, has: RegExp) => {
    const f = box.current
    if (!f) return
    const [a, b] = linesAround(value, f.selectionStart, f.selectionEnd)
    const lines = value.slice(a, b).split('\n')
    const on = lines.every((l) => has.test(l))
    const next = lines.map((l, i) => l.replace(starts, (_, space: string) => space + (on ? '' : sign(i + 1)))).join('\n')
    typeIn(f, next, a, b)
    f.setSelectionRange(lines.length > 1 ? a : a + next.length, a + next.length)
  }
  const tools: ([name: string, icon: ReactNode, act: () => void] | null)[] = [
    [tr('Heading'), <TextHIcon aria-hidden />, () => start(() => '## ', /^#{1,6} /)],
    [tr('Bold'), <TextBIcon aria-hidden />, () => wrap('**')],
    [tr('Italic'), <TextItalicIcon aria-hidden />, () => wrap('_')],
    [tr('Code'), <CodeIcon aria-hidden />, () => wrap('`')],
    [tr('Link'), <LinkIcon aria-hidden />, () => wrap('[', '](https://)', 'link')],
    null,
    [tr('Bullet list'), <ListBulletsIcon aria-hidden />, () => start(() => '- ', /^\s*[-*+] (?!\[)/)],
    [tr('Numbered list'), <ListNumbersIcon aria-hidden />, () => start((n) => `${n}. `, /^\s*\d+[.)] /)],
    [tr('Checklist'), <ListChecksIcon aria-hidden />, () => start(() => '- [ ] ', /^\s*[-*+] \[[ xX]\] /)],
    [tr('Quote'), <QuotesIcon aria-hidden />, () => start(() => '> ', /^> /)],
  ]
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const f = e.currentTarget
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'b' || e.key === 'i')) {
      e.preventDefault()
      wrap(e.key === 'b' ? '**' : '_')
    }
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || f.selectionStart !== f.selectionEnd) return
    // Enter carries a list on. On an empty item it ends the list.
    const [a] = linesAround(value, f.selectionStart, f.selectionStart)
    const line = value.slice(a, f.selectionStart)
    const sign = /^(\s*)([-*+] \[[ xX]\] |[-*+] |\d+[.)] |> )/.exec(line)
    if (!sign) return
    e.preventDefault()
    if (line === sign[0]) return typeIn(f, '', a, f.selectionStart)
    const number = /^\d+/.exec(sign[2] ?? '')
    typeIn(f, `\n${sign[1]}${number ? sign[2]?.replace(/^\d+/, String(Number(number[0]) + 1)) : sign[2]?.replace(/\[[xX]\]/, '[ ]')}`)
  }
  return (
    <FieldFrame label={label} {...frame}>
      <div className={cx('min-w-0 overflow-clip', fieldBox(error, disabled, good ? 'good' : undefined))}>
        <div className="m-px flex flex-wrap items-center gap-0.5 border-b border-line p-1.5">
          <div role="group" aria-label={tr('Formatting')} className={cx('flex flex-wrap items-center gap-0.5', preview && 'invisible')}>
            {tools.map((t, i) => (t ? <Button key={t[0]} look="quiet" size="small" icon aria-label={t[0]} title={t[0]} disabled={disabled} onClick={t[2]}>{t[1]}</Button> : <i key={i} aria-hidden className="mx-1 h-5 w-px bg-line" />))}
          </div>
          <Button look="quiet" size="small" aria-pressed={preview} onClick={() => setPreview(!preview)} className="ms-auto aria-pressed:bg-fill-strong"><EyeIcon aria-hidden />{tr('Preview')}</Button>
        </div>
        <Field.Control
          value={value}
          onValueChange={onChange}
          render={<textarea ref={box} rows={rows} placeholder={placeholder} onKeyDown={keys} hidden={preview} />}
          className="block field-sizing-content max-h-120 w-full resize-none bg-transparent px-3.5 py-3 leading-relaxed outline-none placeholder:text-ink-3 [&[hidden]]:hidden"
          style={{ minHeight: `calc(${rows} * 1lh + 1.5rem)` }}
        />
        {preview && <div role="region" aria-label={tr('Preview of {label}', { label })} tabIndex={0} className="max-h-120 min-h-40 overflow-y-auto px-3.5 py-3 -outline-offset-2">{value.trim() ? <Markdown top={3}>{value}</Markdown> : <p className="text-ink-2">{tr('Nothing written yet.')}</p>}</div>}
      </div>
    </FieldFrame>
  )
}
