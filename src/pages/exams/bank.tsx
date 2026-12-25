import { PlusIcon } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { type Exam, exams, shareRight, tries } from '@/demo/exams'
import { kinds, mark, type Kind, type Question, type Reply } from '@/lib/exam'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from '@/ui/button'
import { type Column, DataTable } from '@/ui/data-table'
import { Dialog, DialogClose } from '@/ui/dialog'
import { Select } from '@/ui/select'
import { toast } from '@/ui/toast'
import { Ask, hints, Picture, pointsWord, Reviewed } from './parts'

/** A question to try out. Nothing is kept. */
export function TryOut({ q }: { q: Question }) {
  const [reply, setReply] = useState<Reply>()
  const [shown, setShown] = useState(false)
  const points = mark(q, reply)
  return (
    <div className="grid gap-5">
      {hints[q.kind] && <p className="text-ink-2">{hints[q.kind]}</p>}
      <Picture of={q.picture} size={112} />
      {shown ? (
        <>
          <p role="status" className="font-[560]">{points === undefined ? tr('A person marks this one') : tr('{points} of {points2}', { points: count(points), points2: pointsWord(q.points) })}</p>
          <Reviewed q={q} reply={reply} reveal />
          {q.kind === 'long' && q.model && <div><p className="font-[560]">{tr('A good answer')}</p><p className="text-ink-2">{q.model}</p></div>}
          <Button look="secondary" className="justify-self-start" onClick={() => { setReply(undefined); setShown(false) }}>{tr('Try again')}</Button>
        </>
      ) : (
        <>
          <Ask q={q} mix seed="try" reply={reply} onReply={setReply} />
          <Button look="secondary" className="justify-self-start" onClick={() => setShown(true)}>{tr('Check the answer')}</Button>
        </>
      )}
    </div>
  )
}

function AddTo({ picked, onDone }: { picked: Question[]; onDone: () => void }) {
  const list = exams.use().filter((e) => e.state === 'Draft')
  const [open, setOpen] = useState(false)
  const [to, setTo] = useState<string>()
  const chosen: Exam | undefined = list.find((e) => e.id === to)
  const add = () => {
    if (!chosen) return
    const before = exams.get()
    // Copies them, so changing one exam never changes another.
    exams.set((all) => all.map((e) => (e.id === chosen.id ? { ...e, questions: [...e.questions, ...picked.map((q) => ({ ...q, id: crypto.randomUUID() }))] } : e)))
    toast(tr('{n} {x} added to {title}', { n: picked.length, x: picked.length === 1 ? tr('question') : tr('questions'), title: chosen.title }), { undo: () => exams.set(() => before) })
    setOpen(false)
    onDone()
  }
  return (
    <Dialog
      open={open} onOpenChange={setOpen} title={tr('Add to an exam')} intro={tr('It gets its own copy. You can only add to drafts.')}
      trigger={<Button look="secondary"><PlusIcon aria-hidden />{tr('Add to an exam')}</Button>}
      actions={<><DialogClose render={<Button look="secondary">{tr('Cancel')}</Button>} /><Button disabled={!chosen} onClick={add}>{tr('Add')}</Button></>}
    >
      {list.length ? <Select label={tr('Exam')} value={to} onChange={setTo} options={list.map((e) => ({ value: e.id, label: e.title || tr('No name yet') }))} /> : <p>{tr('There are no drafts. Make a new exam first, then come back.')}</p>}
    </Dialog>
  )
}

export function QuestionBank() {
  const list = exams.use()
  const all = tries.use()
  const [kind, setKind] = useState<Kind | 'any'>('any')
  const [from, setFrom] = useState('any')
  const [look, setLook] = useState<Question>()
  const rows = useMemo(() => list.flatMap((e) => {
    const mine = all.filter((t) => t.exam === e.id)
    return e.questions.filter((q) => q.text.trim()).map((q) => ({ q, exam: e, share: shareRight(q, mine) ?? -1 }))
  }), [list, all])
  type Row = (typeof rows)[number]
  const shown = rows.filter((r) => (kind === 'any' || r.q.kind === kind) && (from === 'any' || r.exam.id === from))
  const columns: Column<Row>[] = [
    { id: 'text', header: tr('Question'), width: 420, value: (r) => r.q.text, cell: (r) => <button type="button" onClick={() => setLook(r.q)} className="max-w-full truncate rounded text-start font-[560] hover:underline hover:underline-offset-4">{r.q.text}</button> },
    { id: 'kind', header: tr('Kind'), width: 170, value: (r) => kinds[r.q.kind].name },
    { id: 'exam', header: tr('Exam'), width: 200, value: (r) => r.exam.title },
    { id: 'points', header: tr('Points'), width: 80, number: true, value: (r) => r.q.points },
    { id: 'share', header: tr('Points earned'), width: 125, number: true, value: (r) => r.share, cell: (r) => (r.share < 0 ? '' : `${r.share}%`) },
  ]
  return (
    <>
      <div className="mb-5">
        <h1>{tr('Question bank')}</h1>
        <p className="mt-1 text-ink-2">{tr('Every question you have written. Press one to try it, or tick a few to use them again.')}</p>
      </div>
      <DataTable
        label={tr('Questions')} rows={shown} columns={columns} getId={(r) => `${r.exam.id} ${r.q.id}`} nameRow={(r) => r.q.text} pageSize={12} search={tr('Find a question')} choose empty={tr('No questions like that.')}
        filters={
          <>
            <Select hideLabel className="w-48 max-sm:flex-1" label={tr('Kind')} value={kind} onChange={setKind} options={[{ value: 'any' as const, label: tr('Any kind') }, ...(Object.keys(kinds) as Kind[]).map((k) => ({ value: k, label: kinds[k].name, group: kinds[k].group }))]} />
            <Select hideLabel className="w-52 max-sm:flex-1" label={tr('Exam')} value={from} onChange={setFrom} options={[{ value: 'any', label: tr('Any exam') }, ...list.map((e) => ({ value: e.id, label: e.title || tr('No name yet') }))]} />
          </>
        }
        actions={(picked, clear) => <AddTo picked={picked.map((r) => r.q)} onDone={clear} />}
      />
      <Dialog size="medium" open={!!look} onOpenChange={(open) => !open && setLook(undefined)} title={look?.text ?? ''}>{look && <TryOut key={look.id} q={look} />}</Dialog>
    </>
  )
}
