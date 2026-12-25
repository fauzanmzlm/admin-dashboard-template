import { cx } from '@/lib/cx'
import { highlight, type Piece } from '@/lib/highlight'
import { tr } from '@/lib/i18n'
import { CopyCode } from './copy-code'

const colours: Record<NonNullable<Piece['kind']>, string> = { word: 'text-chart-1', tag: 'text-chart-1', text: 'text-good', number: 'text-warn', note: 'text-ink-3 italic' }

/** Coloured code, without the frame. */
export const Highlighted = ({ code }: { code: string }) => highlight(code).map((p, i) => (p.kind ? <span key={i} className={colours[p.kind]}>{p.text}</span> : p.text))

type Props = {
  code: string
  /** Says what the code is, such as a file name. */
  name: string
  numbers?: boolean
  /** Lines to point out, counted from 1. */
  mark?: number[]
}

export function CodeBlock({ code, name, numbers, mark = [] }: Props) {
  const lines = code.split('\n')
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl bg-side ring-1 ring-line">
      <div className="flex items-center justify-between gap-3 border-b border-line py-2 ps-4 pe-2">
        <p className="truncate text-[0.8125rem] font-[560]">{name}</p>
        <CopyCode code={code} name={name} />
      </div>
      <pre tabIndex={0} dir="ltr" aria-label={tr('Code in {name}', { name })} className="overflow-auto py-3 font-mono text-[0.8125rem] leading-relaxed -outline-offset-2">
        {numbers || mark.length ? (
          <code className="block w-max min-w-full">
            {lines.map((line, i) => (
              <span key={i} className={cx('flex px-4', mark.includes(i + 1) && 'bg-fill-strong')}>
                {numbers && <span aria-hidden className="w-9 shrink-0 text-ink-2 select-none">{i + 1}</span>}
                <span><Highlighted code={line} />{'\n'}</span>
              </span>
            ))}
          </code>
        ) : (
          <code className="block w-max px-4"><Highlighted code={code} /></code>
        )}
      </pre>
    </div>
  )
}
