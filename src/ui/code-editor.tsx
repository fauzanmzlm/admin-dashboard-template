import { Field } from '@base-ui/react/field'
import type { KeyboardEvent } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { linesAround, typeIn } from '@/lib/typing'
import { Highlighted } from './code-block'
import { CopyCode } from './copy-code'
import { FieldFrame, type FieldLook, fieldBox } from './field'

export type CodeProblem = { say: string; line?: number }

type Props = Omit<FieldLook, 'size'> & {
  label: string
  value: string
  onChange: (value: string) => void
  /** Looks for a mistake while people type. */
  check?: (code: string) => CodeProblem | undefined
  /** The fewest lines to show. */
  rows?: number
  readOnly?: boolean
  hint?: string
  error?: string
  disabled?: boolean
  hideLabel?: boolean
  className?: string
}

/** Checks JSON, and finds the line when the browser says where it stopped. */
export function checkJson(code: string): CodeProblem | undefined {
  if (!code.trim()) return
  try {
    JSON.parse(code)
  } catch (e) {
    const words = String(e)
    const at = /position (\d+)/.exec(words)?.[1]
    const line = Number(/line (\d+)/.exec(words)?.[1]) || (at ? code.slice(0, Number(at)).split('\n').length : /end of/i.test(words) ? code.trimEnd().split('\n').length : undefined)
    return { line, say: line ? tr('This isn\'t complete JSON yet. Look at line {line}, or the end of the line before it.', { line }) : tr('This isn\'t complete JSON yet. Look for a missing comma, quote or bracket.') }
  }
}

/** A few lines of code or settings, coloured, with line numbers. For whole files, use a full code editor. */
export function CodeEditor({ label, value, onChange, check, rows = 6, readOnly, ...frame }: Props) {
  const problem = check?.(value)
  const error = frame.error ?? problem?.say
  const lines = value.split('\n')
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const f = e.currentTarget
    if (readOnly || e.nativeEvent.isComposing) return
    // Escape lets Tab leave the field, so nobody gets stuck in it.
    if (e.key === 'Escape' && !f.dataset.free) {
      f.dataset.free = 'yes'
      return e.stopPropagation()
    }
    if (e.key === 'Tab' && !f.dataset.free) {
      e.preventDefault()
      const { selectionStart: a, selectionEnd: b } = f
      const [from, to] = linesAround(value, a, b)
      const part = value.slice(from, to)
      if (!e.shiftKey && a === b) return typeIn(f, '  ')
      const next = part.split('\n').map((l) => (e.shiftKey ? l.replace(/^ {1,2}/, '') : l && `  ${l}`)).join('\n')
      if (next === part) return
      typeIn(f, next, from, to)
      const first = e.shiftKey ? -(/^ {0,2}/.exec(part)?.[0].length ?? 0) : 2
      f.setSelectionRange(Math.max(from, a + first), Math.max(from, b + next.length - part.length))
      return
    }
    if (e.key !== 'Tab' && e.key !== 'Shift') delete f.dataset.free
    if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      const before = value.slice(0, f.selectionStart)
      const space = /^ */.exec(before.slice(before.lastIndexOf('\n') + 1))?.[0] ?? ''
      typeIn(f, `\n${space}${/[[{(]$/.test(before.trimEnd()) ? '  ' : ''}`)
    }
  }
  return (
    <FieldFrame label={label} {...frame} error={error}>
      <div className={cx('relative min-w-0', fieldBox(error, frame.disabled, readOnly ? 'fixed' : frame.good ? 'good' : undefined))}>
        <div dir="ltr" className="m-px flex max-h-96 overflow-auto rounded-[inherit] font-mono text-[0.8125rem] leading-relaxed">
          <div aria-hidden className="sticky left-0 z-1 min-w-10 shrink-0 self-stretch border-e border-line bg-side py-3 text-end text-ink-2 select-none">
            {lines.map((_, i) => <div key={i} className={cx('px-2.5', problem?.line === i + 1 && 'bg-bad-fill font-[620] text-bad')}>{i + 1}</div>)}
          </div>
          {/* The colours sit under a see-through text field of the same size. */}
          <div className="relative w-max min-w-0 grow">
            <pre aria-hidden className="py-3 pr-14 pl-3" style={{ minHeight: `calc(${rows} * 1lh + 1.5rem)` }}><Highlighted code={`${value}\n`} /></pre>
            <Field.Control
              value={value}
              onValueChange={onChange}
              onFocus={(e) => delete e.currentTarget.dataset.free}
              render={<textarea wrap="off" spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" readOnly={readOnly} onKeyDown={keys} />}
              className="absolute inset-0 size-full resize-none overflow-hidden bg-transparent py-3 pr-14 pl-3 whitespace-pre caret-ink outline-none [-webkit-text-fill-color:transparent]"
            />
          </div>
        </div>
        <span className="absolute top-2 right-2 rounded-lg bg-panel"><CopyCode code={value} name={label} /></span>
      </div>
    </FieldFrame>
  )
}
