import { ArrowDownIcon, ArrowUpIcon, CopyIcon, PlusIcon, TrashIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { today } from '@/demo/data'
import { type Exam, exams, tries } from '@/demo/exams'
import { Tile, tileIds, tiles } from '@/demo/tiles'
import { cx } from '@/lib/cx'
import { blankQuestion, kinds, type Kind, problems, type Question, readNumber } from '@/lib/exam'
import { tr } from '@/lib/i18n'
import { Alert } from '@/ui/alert'
import { Breadcrumb, Empty } from '@/ui/bits'
import { Button, LinkButton } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { DateField } from '@/ui/date-field'
import { Dialog } from '@/ui/dialog'
import { TextArea, TextField } from '@/ui/field'
import { useLeaveGuard } from '@/ui/leave-guard'
import { Menu } from '@/ui/menu'
import { RadioPick } from '@/ui/radio'
import { RowsField } from '@/ui/rows-field'
import { Select } from '@/ui/select'
import { SortableList } from '@/ui/sortable'
import { Stepper } from '@/ui/stepper'
import { Switch } from '@/ui/switch'
import { Tabs } from '@/ui/tabs'
import { TagField } from '@/ui/tag-field'
import { toast } from '@/ui/toast'
import { TryOut } from './bank'
import { NoExam } from './intro'
import { pointsWord } from './parts'

const allKinds = Object.keys(kinds) as Kind[]
type Of<K extends Kind> = Extract<Question, { kind: K }>
const newChoice = () => ({ id: crypto.randomUUID(), text: '' })

/** The choices, with a mark beside each right one. */
function Choices({ q, onChange }: { q: Of<'one' | 'many' | 'order'>; onChange: (q: Question) => void }) {
  const swap = (i: number, by: number) => {
    const next = [...q.choices]
    const [moved] = next.splice(i, 1)
    if (moved) next.splice(i + by, 0, moved)
    onChange({ ...q, choices: next })
  }
  const rows = (
    <RowsField label={tr('Choices')} one={tr('choice')} min={2} max={8} rows={q.choices} onChange={(choices) => onChange({ ...q, choices })} blank={newChoice}>
      {(c, set, i) => (
        <div className="flex items-center gap-2.5">
          {q.kind === 'one' && <Radio.Root value={c.id} aria-label={tr('Choice {i} is right', { i: i + 1 })} className="grid size-[1.125rem] shrink-0 place-items-center rounded-full bg-panel ring-1 ring-edge ring-inset data-checked:bg-act data-checked:ring-act"><Radio.Indicator className="size-1.5 rounded-full bg-on-act" /></Radio.Root>}
          {q.kind === 'many' && <Checkbox aria-label={tr('Choice {i} is right', { i: i + 1 })} checked={q.right.includes(c.id)} onCheckedChange={(yes) => onChange({ ...q, right: yes ? [...q.right, c.id] : q.right.filter((x) => x !== c.id) })} />}
          {q.kind === 'order' && <span aria-hidden className="w-4 text-end text-ink-3">{i + 1}</span>}
          <TextField hideLabel className="min-w-0 flex-1" label={tr('Choice {i}', { i: i + 1 })} placeholder={tr('Choice {i}', { i: i + 1 })} autoComplete="off" value={c.text} onValueChange={(text) => set({ text })} />
          {q.kind === 'order' && (
            <span className="flex">
              <Button look="quiet" icon aria-label={tr('Move choice {i} up', { i: i + 1 })} disabled={!i} onClick={() => swap(i, -1)}><ArrowUpIcon aria-hidden /></Button>
              <Button look="quiet" icon aria-label={tr('Move choice {i} down', { i: i + 1 })} disabled={i === q.choices.length - 1} onClick={() => swap(i, 1)}><ArrowDownIcon aria-hidden /></Button>
            </span>
          )}
        </div>
      )}
    </RowsField>
  )
  return (
    <div className="grid gap-2">
      <p className="font-[560]">{tr('Choices')}</p>
      <p className="-mt-1 text-[0.8125rem] text-ink-3">{q.kind === 'one' ? tr('Mark the right one.') : q.kind === 'many' ? tr('Tick every right one.') : tr('Write them in the right order. People see them mixed.')}</p>
      {q.kind === 'one' ? <RadioGroup aria-label={tr('Right answer')} value={q.right || null} onValueChange={(v) => onChange({ ...q, right: String(v ?? '') })}>{rows}</RadioGroup> : rows}
    </div>
  )
}

function NumberAnswer({ q, onChange }: { q: Of<'number'>; onChange: (q: Question) => void }) {
  // Kept as typed, so a half-finished "1." isn't changed under someone's fingers.
  const [right, setRight] = useState(Number.isNaN(q.right) ? '' : String(q.right))
  const [off, setOff] = useState(String(q.off))
  return (
    <div className="grid max-w-md grid-cols-3 items-start gap-3">
      <TextField label={tr('Right number')} inputMode="decimal" autoComplete="off" value={right} onValueChange={(v) => { setRight(v); onChange({ ...q, right: readNumber(v) ?? Number.NaN }) }} />
      <TextField label={tr('Give or take')} inputMode="decimal" autoComplete="off" value={off} onValueChange={(v) => { setOff(v); onChange({ ...q, off: Math.abs(readNumber(v) ?? 0) }) }} />
      <TextField label={tr('Unit')} mark="optional" autoComplete="off" placeholder={tr('cm')} value={q.unit} onValueChange={(unit) => onChange({ ...q, unit })} />
    </div>
  )
}

function Answer({ q, onChange }: { q: Question; onChange: (q: Question) => void }): ReactNode {
  switch (q.kind) {
    case 'one': case 'many': case 'order': return <Choices q={q} onChange={onChange} />
    case 'truth': return <RadioPick label={tr('Right answer')} look="chips" value={String(q.right)} onChange={(v) => onChange({ ...q, right: v === 'true' })} options={[{ value: 'true', label: tr('True') }, { value: 'false', label: tr('False') }]} />
    case 'number': return <NumberAnswer q={q} onChange={onChange} />
    case 'short': return <TagField className="max-w-lg" label={tr('Answers that count')} hint={tr('Add every wording you accept. Capitals and accents don\'t matter.')} placeholder={tr('Type one, then press Enter')} value={q.right} onChange={(right) => onChange({ ...q, right })} />
    case 'long': return <TextArea className="max-w-2xl" label={tr('What a good answer says')} hint={tr('Only the person who marks it sees this')} rows={3} value={q.model} onChange={(model) => onChange({ ...q, model })} />
    case 'match': return (
      <div className="grid gap-2">
        <p className="font-[560]">{tr('Pairs')}</p>
        <p className="-mt-1 text-[0.8125rem] text-ink-3">{tr('People see the left side, and choose from the right sides, mixed.')}</p>
        <RowsField label={tr('Pairs')} one={tr('pair')} min={2} max={8} rows={q.pairs} onChange={(pairs) => onChange({ ...q, pairs })} blank={() => ({ id: crypto.randomUUID(), left: '', right: '' })}>
          {(p, set, i) => <div className="grid grid-cols-2 gap-2"><TextField hideLabel label={tr('Pair {i}, left', { i: i + 1 })} autoComplete="off" value={p.left} onValueChange={(left) => set({ left })} /><TextField hideLabel label={tr('Pair {i}, right', { i: i + 1 })} autoComplete="off" value={p.right} onValueChange={(right) => set({ right })} /></div>}
        </RowsField>
      </div>
    )
  }
}

function QuestionEditor({ q, at, checked, onChange, onCopy, onRemove }: { q: Question; at: number; checked: boolean; onChange: (q: Question) => void; onCopy: () => void; onRemove: () => void }) {
  const found = problems(q)
  return (
    <section aria-label={tr('Question {at}', { at: at + 1 })} className="grid gap-6">
      <div className="flex flex-wrap items-center gap-1">
        <h2 className="me-auto">{tr('Question {at}', { at: at + 1 })}</h2>
        <Dialog size="medium" title={q.text || tr('No question yet')} trigger={<Button look="secondary" size="small" disabled={found.length > 0}>{tr('Try it')}</Button>}><TryOut key={JSON.stringify(q)} q={q} /></Dialog>
        <Button look="quiet" size="small" icon aria-label={tr('Copy this question')} onClick={onCopy}><CopyIcon /></Button>
        <Button look="quiet" size="small" icon aria-label={tr('Delete this question')} onClick={onRemove}><TrashIcon /></Button>
      </div>
      {checked && found.length > 0 && <ul className="grid gap-1 text-bad">{found.map((f) => <li key={f} className="flex items-center gap-1.5"><WarningCircleIcon weight="fill" aria-hidden />{f}</li>)}</ul>}
      <div className="flex flex-wrap items-start gap-4">
        <Select className="w-60" label={tr('Kind')} value={q.kind} onChange={(kind) => onChange(blankQuestion(kind, q))} options={allKinds.map((k) => ({ value: k, label: kinds[k].name, group: kinds[k].group }))} />
        <Stepper label={tr('Points')} min={1} max={10} value={q.points} onChange={(points) => onChange({ ...q, points })} />
        <Select className="w-52" label={tr('Picture')} value={q.picture ?? 'none'} onChange={(p) => onChange({ ...q, picture: p === 'none' ? undefined : p })} options={[{ value: 'none', label: tr('No picture') }, ...tileIds.map((id) => ({ value: id as string, label: tiles[id].name, group: tr('Tiles'), art: <Tile id={id} size={20} className="rounded-xs" /> }))]} />
      </div>
      <TextArea className="max-w-2xl" label={tr('Question')} rows={2} value={q.text} onChange={(text) => onChange({ ...q, text })} />
      <Answer key={`${q.id}${q.kind}`} q={q} onChange={onChange} />
      <TextArea className="max-w-2xl" label={tr('Why')} mark="optional" hint={tr('Shown with the result, so people learn from it')} rows={2} value={q.why ?? ''} onChange={(why) => onChange({ ...q, why: why || undefined })} />
    </section>
  )
}

const fresh = (): Exam => ({ id: crypto.randomUUID().slice(0, 8), title: '', about: '', state: 'Draft', minutes: 20, pass: 70, tries: 2, shuffle: true, reveal: true, questions: [blankQuestion('one')] })

function Editor({ exam }: { exam?: Exam }) {
  const go = useNavigate()
  const [first] = useState(() => exam ?? fresh())
  const [d, setD] = useState(first)
  const [on, setOn] = useState(first.questions[0]?.id)
  const [tab, setTab] = useState('questions')
  const [checked, setChecked] = useState(false)
  const side = useRef<HTMLDivElement>(null)
  const goTo = useRef(false)
  const { guard, letGo } = useLeaveGuard(d !== first)
  const taken = tries.use().filter((t) => t.exam === d.id).length
  const set = (part: Partial<Exam>) => setD((now) => ({ ...now, ...part }))
  const at = d.questions.findIndex((q) => q.id === on)
  const q = d.questions[at]
  const bad = d.questions.filter((x) => problems(x).length)
  const points = d.questions.reduce((n, x) => n + x.points, 0)

  // A new question takes the keyboard to its text. On phones the editor sits under the list, so it scrolls there too.
  useEffect(() => {
    if (!goTo.current) return
    goTo.current = false
    side.current?.querySelector('textarea')?.focus()
  }, [on])
  const add = (next: Question, where = d.questions.length) => {
    goTo.current = true
    set({ questions: d.questions.toSpliced(where, 0, next) })
    setOn(next.id)
  }
  const remove = () => {
    if (!q) return
    set({ questions: d.questions.filter((x) => x !== q) })
    setOn((d.questions[at + 1] ?? d.questions[at - 1])?.id)
    toast(tr('Question {at} deleted', { at: at + 1 }), { undo: () => { setD((now) => ({ ...now, questions: now.questions.toSpliced(at, 0, q) })); setOn(q.id) } })
  }
  const save = (state: Exam['state']) => {
    // A draft can be half finished. Anything people can open can't.
    if (state !== 'Draft' && (!d.title.trim() || !d.questions.length || bad.length)) {
      setChecked(true)
      if (d.title.trim() && bad[0]) { setTab('questions'); setOn(bad[0].id) }
      toast(tr('Not ready to open'), { bad: true, detail: !d.title.trim() ? tr('Give the exam a name.') : bad.length ? tr('{n} {x} another look.', { n: bad.length, x: bad.length === 1 ? tr('question needs') : tr('questions need') }) : tr('Add at least one question.') })
      return
    }
    const next = { ...d, state, title: d.title.trim() || tr('Exam without a name') }
    exams.set((all) => (all.some((x) => x.id === d.id) ? all.map((x) => (x.id === d.id ? next : x)) : [next, ...all]))
    letGo()
    void go(state === 'Draft' ? '/exams/manage' : `/exams/manage/${d.id}`)
    toast(state === 'Draft' ? tr('Draft saved') : first.state === 'Draft' ? tr('{title} is open', { title: next.title }) : tr('Changes saved'))
  }

  const questions = (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-10 gap-y-8 pt-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <div className="lg:sticky lg:top-20">
        {d.questions.length > 0 && (
          <div className="lg:max-h-[calc(100dvh-14rem)] lg:overflow-y-auto lg:p-1 lg:-m-1">
            <SortableList label={tr('Questions')} items={d.questions.map((x, i) => ({ id: x.id, name: x.text || tr('question {i}', { i: i + 1 }) }))} onChange={(next) => set({ questions: next.flatMap((n) => d.questions.find((x) => x.id === n.id) ?? []) })}>
              {(i, n) => {
                const x = d.questions[n]
                const wrong = checked && x && problems(x).length > 0
                return x && (
                  <button type="button" aria-current={i.id === on} onClick={() => { setOn(i.id); if (innerWidth < 1024) side.current?.scrollIntoView({ block: 'start' }) }} className={cx('-my-1 -ms-1 -me-2 block w-[calc(100%+0.75rem)] rounded-lg px-2 py-1 text-start hover:bg-fill', i.id === on && 'bg-fill')}>
                    <span className="line-clamp-2 font-[560]">{n + 1}. {x.text || <span className="text-ink-3">{tr('No question yet')}</span>}</span>
                    <span className={cx('text-[0.8125rem]', wrong ? 'text-bad' : 'text-ink-2')}>{wrong ? tr('Needs another look') : `${kinds[x.kind].name}, ${pointsWord(x.points)}`}</span>
                  </button>
                )
              }}
            </SortableList>
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Menu trigger={<Button look="secondary"><PlusIcon aria-hidden />{tr('Add question')}</Button>} entries={allKinds.map((k) => ({ label: kinds[k].name, run: () => add(blankQuestion(k)) }))} />
          <span className="text-ink-2">{pointsWord(points)}</span>
        </div>
      </div>
      <div ref={side} className="min-w-0">
        {q ? <QuestionEditor key={q.id} q={q} at={at} checked={checked} onChange={(next) => set({ questions: d.questions.map((x) => (x.id === next.id ? next : x)) })} onCopy={() => add({ ...q, id: crypto.randomUUID() }, at + 1)} onRemove={remove} /> : <Empty title={tr('No questions yet')}>{tr('Add one, or take some from the question bank.')}</Empty>}
      </div>
    </div>
  )
  const rules = (
    <div className="grid max-w-xl gap-6 pt-6">
      <TextArea label={tr('What it is about')} rows={2} limit={160} value={d.about} onChange={(about) => set({ about })} />
      <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
        <Stepper label={tr('Minutes')} min={0} max={240} step={5} value={d.minutes} onChange={(minutes) => set({ minutes })} hint={d.minutes ? undefined : tr('No time limit')} />
        <Stepper label={tr('To pass')} unit="%" min={0} max={100} step={5} value={d.pass} onChange={(pass) => set({ pass })} hint={tr('{Math} of {points}', { Math: Math.ceil((points * d.pass) / 100), points: pointsWord(points) })} />
        <Stepper label={tr('Tries')} min={1} max={10} value={d.tries} onChange={(n) => set({ tries: n })} />
      </div>
      <DateField className="max-w-60" label={tr('Last day')} mark="optional" today={today} min={today} value={d.until} onChange={(until) => set({ until })} />
      <div className="grid gap-5">
        <Switch hint={tr('Each person gets the questions and choices in another order')} checked={d.shuffle} onCheckedChange={(v) => set({ shuffle: v })}>{tr('Mix the order')}</Switch>
        <Switch hint={tr('Turn it off while others still have to take it')} checked={d.reveal} onCheckedChange={(v) => set({ reveal: v })}>{tr('Show the right answers afterwards')}</Switch>
      </div>
    </div>
  )
  return (
    <>
      <Breadcrumb items={[{ label: tr('Manage exams'), to: '/exams/manage' }, ...(exam ? [{ label: exam.title, to: `/exams/manage/${exam.id}` }, { label: tr('Change') }] : [{ label: tr('New') }])]} />
      <div className="mt-4 mb-6 flex flex-wrap items-center gap-2">
        <h1 className="me-auto">{exam ? tr('Change {title}', { title: exam.title }) : tr('New exam')}</h1>
        <LinkButton look="quiet" to="/exams/manage">{tr('Cancel')}</LinkButton>
        {first.state === 'Draft' && <Button look="secondary" onClick={() => save('Draft')}>{tr('Save as draft')}</Button>}
        <Button onClick={() => save(first.state === 'Draft' ? 'Open' : first.state)}>{first.state === 'Draft' ? tr('Open it') : tr('Save')}</Button>
      </div>
      {taken > 0 && <div className="mb-6"><Alert tone="warn" title={tr('{taken} people have taken this exam', { taken })}>{tr('If you change a right answer or its points, their scores change too.')}</Alert></div>}
      <TextField className="mb-6 max-w-xl" label={tr('Name')} autoComplete="off" value={d.title} onValueChange={(title) => set({ title })} error={checked && !d.title.trim() ? tr('Give the exam a name') : undefined} />
      <Tabs label={tr('Parts of the exam')} value={tab} onChange={setTab} tabs={[{ value: 'questions', label: tr('Questions'), count: d.questions.length, panel: questions }, { value: 'rules', label: tr('Rules'), panel: rules }]} />
      {guard}
    </>
  )
}

export function ExamEdit() {
  const { id } = useParams()
  const exam = exams.use().find((e) => e.id === id)
  if (id && !exam) return <NoExam back="/exams/manage" />
  return <Editor key={id ?? 'new'} exam={exam} />
}
