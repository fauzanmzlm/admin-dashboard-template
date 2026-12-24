import { CheckCircleIcon, CheckIcon, CircleIcon, HourglassMediumIcon, type Icon, LockSimpleIcon, MinusCircleIcon, PencilSimpleLineIcon, XCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { type Exam, type Outcome } from '@/demo/exams'
import { Tile, type TileId } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { answered, mark, muddled, type Question, type Reply, shuffle } from '@/lib/exam'
import { count } from '@/lib/format'
import { Checkbox } from '@/ui/checkbox'
import { TextArea, TextField } from '@/ui/field'
import { RadioPick } from '@/ui/radio'
import { Select } from '@/ui/select'
import { SortableList } from '@/ui/sortable'

const looks: Record<Outcome | Exam['state'], [Icon, string]> = {
  Passed: [CheckCircleIcon, 'text-good'], 'Not passed': [XCircleIcon, 'text-bad'], 'To mark': [HourglassMediumIcon, 'text-warn'],
  Draft: [PencilSimpleLineIcon, 'text-ink-3'], Open: [CircleIcon, 'text-good'], Closed: [LockSimpleIcon, 'text-ink-3'],
}
export function Mark({ is, words }: { is: keyof typeof looks; words?: string }) {
  const [Look, colour] = looks[is]
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><Look size={16} weight="fill" aria-hidden className={colour} />{words ?? is}</span>
}

export const pointsWord = (n: number) => `${count(n)} ${n === 1 ? 'point' : 'points'}`

export function Picture({ of, size = 144 }: { of?: string; size?: number }) {
  // The name would give the answer away, so say only that there is a picture.
  return of ? <div role="img" aria-label="Picture for this question"><Tile id={of as TileId} size={size} className="rounded-lg" /></div> : null
}

export const hints: Record<Question['kind'], string | undefined> = {
  one: undefined, truth: undefined, many: 'Choose every right answer. A wrong tick takes one away.', number: 'Type a number.', short: 'A word or two is enough. Capitals and accents don’t matter.',
  order: 'Drag them, or use the keyboard.', match: undefined, long: 'Someone reads this answer, so it takes a little longer to mark.',
}

/** One question, to answer. The seed keeps the choices in the same mixed order each time. */
export function Ask({ q, reply, onReply, seed, mix }: { q: Question; reply?: Reply; onReply: (reply?: Reply) => void; seed: string; mix: boolean }) {
  const text = typeof reply === 'string' ? reply : ''
  const mixed = <T,>(items: T[]) => (mix ? shuffle(items, seed + q.id) : items)
  switch (q.kind) {
    case 'one':
      return <RadioPick hideLabel label={q.text} value={text || undefined} onChange={onReply} options={mixed(q.choices).map((c) => ({ value: c.id, label: c.text }))} />
    case 'truth':
      return <RadioPick hideLabel label={q.text} value={typeof reply === 'boolean' ? String(reply) : undefined} onChange={(v) => onReply(v === 'true')} options={[{ value: 'true', label: 'True' }, { value: 'false', label: 'False' }]} />
    case 'many': {
      const on = Array.isArray(reply) ? reply : []
      return (
        <div role="group" aria-label={q.text} className="grid gap-2">
          {mixed(q.choices).map((c) => (
            <div key={c.id} className={cx('rounded-xl ring-inset *:min-h-12 *:cursor-pointer *:px-3.5 *:py-3 *:font-[560] hover:bg-side', on.includes(c.id) ? 'bg-fill ring-2 ring-act' : 'ring-1 ring-line')}>
              <Checkbox checked={on.includes(c.id)} onCheckedChange={(add) => onReply(add ? [...on, c.id] : on.filter((x) => x !== c.id))}>{c.text}</Checkbox>
            </div>
          ))}
        </div>
      )
    }
    case 'number':
      return <TextField hideLabel size="large" className="max-w-52" label="Your answer" inputMode="decimal" autoComplete="off" after={q.unit} value={text} onValueChange={(v) => onReply(v.replace(/[^\d.,-]/g, ''))} />
    case 'short':
      return <TextField hideLabel size="large" className="max-w-sm" label="Your answer" autoComplete="off" value={text} onValueChange={onReply} />
    case 'long': {
      const words = text.trim() ? text.trim().split(/\s+/).length : 0
      return (
        <div className="grid gap-1.5">
          <TextArea hideLabel label="Your answer" rows={7} value={text} onChange={onReply} />
          <p className="text-end text-[0.8125rem] text-ink-3">{count(words)} {words === 1 ? 'word' : 'words'}</p>
        </div>
      )
    }
    case 'order': {
      const order = Array.isArray(reply) && reply.length === q.choices.length ? reply : muddled(q.choices.map((c) => c.id), seed + q.id)
      const items = order.map((id) => ({ id, name: q.choices.find((c) => c.id === id)?.text ?? '' }))
      return <SortableList label={q.text} items={items} onChange={(next) => onReply(next.map((i) => i.id))}>{(i, at) => <span className="flex gap-3 font-[560]"><span className="w-4 text-end font-[450] text-ink-3">{at + 1}</span>{i.name}</span>}</SortableList>
    }
    case 'match': {
      const chosen = reply && typeof reply === 'object' && !Array.isArray(reply) ? reply : {}
      const rights = muddled([...new Set(q.pairs.map((p) => p.right))], seed + q.id)
      return (
        <ul aria-label={q.text} className="grid divide-y divide-line border-y border-line">
          {q.pairs.map((p) => (
            <li key={p.id} className="grid items-center gap-x-6 gap-y-2 py-3 sm:grid-cols-2">
              <span aria-hidden className="font-[560]">{p.left}</span>
              <Select hideLabel label={p.left} value={chosen[p.id] || undefined} onChange={(v) => onReply({ ...chosen, [p.id]: v })} options={rights.map((r) => ({ value: r, label: r }))} />
            </li>
          ))}
        </ul>
      )
    }
  }
}

type Row = { text: string; state?: 'right' | 'wrong' | 'missed'; note?: string }
const rowLook = { right: [CheckCircleIcon, 'text-good', 'Right'], wrong: [XCircleIcon, 'text-bad', 'Wrong'], missed: [MinusCircleIcon, 'text-warn', 'Missed'] } as const

/** What someone answered, set against the right answers. Without `reveal` it only shows the answer. */
export function Reviewed({ q, reply, reveal }: { q: Question; reply?: Reply; reveal: boolean }) {
  const none = !answered(q, reply) && q.kind !== 'match'
  const right = mark(q, reply) === q.points
  const list = Array.isArray(reply) ? reply : []
  const rows: Row[] = []
  let answer: ReactNode
  if (q.kind === 'one') rows.push(...q.choices.filter((c) => c.id === reply || (reveal && c.id === q.right)).map((c): Row => ({ text: c.text, state: c.id === q.right ? (c.id === reply ? 'right' : 'missed') : 'wrong', note: c.id === reply ? undefined : 'The right answer' })))
  else if (q.kind === 'many') rows.push(...q.choices.filter((c) => list.includes(c.id) || (reveal && q.right.includes(c.id))).map((c): Row => ({ text: c.text, state: q.right.includes(c.id) ? (list.includes(c.id) ? 'right' : 'missed') : 'wrong', note: list.includes(c.id) ? undefined : 'Also right' })))
  else if (q.kind === 'match') {
    const chosen = reply && typeof reply === 'object' && !Array.isArray(reply) ? reply : {}
    rows.push(...q.pairs.map((p): Row => ({ text: `${p.left}: ${chosen[p.id] ?? 'no answer'}`, state: chosen[p.id] === p.right ? 'right' : 'wrong', note: chosen[p.id] === p.right ? undefined : `It is ${p.right}` })))
  } else if (q.kind === 'order') rows.push(...list.map((id, i): Row => ({ text: `${i + 1}. ${q.choices.find((c) => c.id === id)?.text}`, state: q.choices[i]?.id === id ? 'right' : 'wrong', note: q.choices[i]?.id === id ? undefined : `Belongs in place ${q.choices.findIndex((c) => c.id === id) + 1}` })))
  else if (q.kind === 'long') answer = <blockquote className="border-s-2 border-edge ps-4 whitespace-pre-line">{String(reply ?? '')}</blockquote>
  else {
    const truth = (b: unknown) => (b ? 'True' : 'False')
    const said = q.kind === 'truth' ? truth(reply) : q.kind === 'number' ? `${reply ?? ''} ${q.unit}`.trim() : String(reply ?? '')
    const good = q.kind === 'truth' ? truth(q.right) : q.kind === 'number' ? `${count(q.right)} ${q.unit}`.trim() + (q.off ? `, give or take ${count(q.off)}` : '') : (q.right[0] ?? '')
    if (!none) rows.push({ text: said, state: right ? 'right' : 'wrong' })
    if (!right && reveal) rows.push({ text: good, state: 'missed', note: 'The right answer' })
  }
  return (
    <div className="grid gap-3">
      {none && <p className="text-ink-2">No answer</p>}
      {rows.length > 0 && (
        <ul className="grid gap-2">
          {rows.map((r, i) => {
            const [Look, colour, word] = rowLook[r.state ?? 'wrong']
            return (
              <li key={i} className="flex gap-2.5">
                {reveal ? <Look size={18} weight="fill" aria-hidden className={cx('mt-px shrink-0', colour)} /> : <CheckIcon size={16} aria-hidden className="mt-0.5 shrink-0 text-ink-3" />}
                <span>{reveal && <span className="sr-only">{word}: </span>}{r.text}{reveal && r.note && <span className="text-ink-2">, {r.note.charAt(0).toLowerCase() + r.note.slice(1)}</span>}</span>
              </li>
            )
          })}
        </ul>
      )}
      {!none && answer}
      {reveal && q.why && <p className="max-w-prose text-ink-2">{q.why}</p>}
    </div>
  )
}
