import { FileCsvIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { type ReactElement, useMemo, useRef, useState } from 'react'
import { readCsv } from '@/lib/csv'
import { cx } from '@/lib/cx'
import { count } from '@/lib/format'
import { locale, tr } from '@/lib/i18n'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { Dialog } from './dialog'
import { TextArea, TextField } from './field'
import { Steps } from './progress'
import { Select } from './select'
import { Table } from './table'

export type ImportField = {
  id: string
  name: string
  /** A row without it can't be added. */
  need?: boolean
  /** Other headings that mean the same, such as "company" for a name. */
  same?: string[]
  /** Puts a value in the shape you keep, such as "home" to "Home". */
  tidy?: (value: string) => string
  /** Says what is wrong with a value, or nothing when it is fine. Not asked about empty values. */
  check?: (value: string) => string | undefined
}
type Row = Record<string, string>
type Props = {
  title: string
  trigger: ReactElement
  fields: ImportField[]
  /** What the rows are, for one and for many. */
  names: [one: string, many: string]
  /** Checks a row against the others and what you already have, such as a name that is taken. */
  checkRow?: (row: Row, others: Row[]) => { field: string; problem: string } | undefined
  onAdd: (rows: Row[]) => void
  /** A file to try it with, as text. */
  example?: string
  /** The most rows in one file. */
  limit?: number
}

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')

/** Finds the column for each field: the same name first, then a name that holds it. No column is used twice. */
export function guess(fields: ImportField[], heads: string[]) {
  const map: Record<string, number> = {}
  const names = fields.map((f) => ({ id: f.id, words: [f.name, f.id, ...(f.same ?? [])].map(plain) }))
  for (const fits of [(h: string, w: string) => h === w, (h: string, w: string) => w.length > 2 && h.includes(w)])
    for (const f of names) {
      if (f.id in map) continue
      const at = heads.findIndex((h, i) => !Object.values(map).includes(i) && f.words.some((w) => fits(plain(h), w)))
      if (at >= 0) map[f.id] = at
    }
  return map
}

/** Brings in a CSV file: choose it, match its columns, fix what is wrong, then add the rows. */
export function ImportWindow({ trigger, ...rest }: Props) {
  const [open, setOpen] = useState(false)
  const [run, setRun] = useState(0)
  return (
    <ImportSteps
      key={run} {...rest} trigger={trigger} open={open}
      // Every visit starts fresh.
      onOpenChange={(next) => { if (next) setRun((n) => n + 1); setOpen(next) }}
    />
  )
}

function ImportSteps({ title, trigger, fields, names, checkRow, onAdd, example, limit = 5000, open, onOpenChange }: Props & { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [at, setAt] = useState(0)
  const [name, setName] = useState('')
  const [pasted, setPasted] = useState('')
  const [problem, setProblem] = useState<string>()
  const [heads, setHeads] = useState<string[]>([])
  const [lines, setLines] = useState<string[][]>([])
  const [map, setMap] = useState<Record<string, number>>({})
  const [rows, setRows] = useState<Row[]>([])
  const [fixing, setFixing] = useState<number[]>([])
  const [onlyBad, setOnlyBad] = useState(true)
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const some = (n: number) => `${count(n)} ${names[n === 1 ? 0 : 1]}`

  const read = (text: string, from: string) => {
    const [first, ...found] = readCsv(text)
    const wrong = !first ? tr('This file is empty.') : !found.length ? tr('There is only one line. The first line names the columns, and the rows come under it.') : found.length > limit ? tr('That is {n} rows. Bring in up to {limit} at a time.', { n: count(found.length), limit: count(limit) }) : text.includes('\u0000') ? tr('This is not a CSV file. In Excel, choose Save as, then CSV.') : undefined
    setProblem(wrong)
    if (wrong || !first) return
    setHeads(first)
    setLines(found)
    setMap(guess(fields, first))
    setName(from)
    setAt(1)
  }
  const take = async (file?: File) => {
    if (!file) return
    try {
      read(await file.text(), file.name)
    } catch {
      setProblem(tr('The file could not be read. Try again, or paste the rows below.'))
    }
  }

  const missing = fields.filter((f) => f.need && map[f.id] === undefined)
  const problems = useMemo(() => {
    if (at !== 2) return []
    return rows.map((row) => {
      const bad: Record<string, string> = {}
      for (const f of fields) {
        const v = row[f.id]?.trim() ?? ''
        const wrong = !v ? (f.need ? tr('Fill this in.') : undefined) : f.check?.(v)
        if (wrong) bad[f.id] = wrong
      }
      const clash = Object.keys(bad).length ? undefined : checkRow?.(row, rows)
      if (clash) bad[clash.field] = clash.problem
      return bad
    })
  }, [at, rows, fields, checkRow])
  const isBad = (i: number) => Object.keys(problems[i] ?? {}).length > 0
  const good = rows.filter((_, i) => !isBad(i))
  const bad = rows.length - good.length

  const check = () => {
    const next = lines.map((l) => Object.fromEntries(fields.map((f) => {
      const v = l[map[f.id] ?? -1] ?? ''
      return [f.id, v && f.tidy ? f.tidy(v) : v]
    })))
    setRows(next)
    setFixing([])
    setOnlyBad(true)
    setAt(2)
  }
  // A row stays in sight once someone has started on it, even after it is fixed.
  const shown = rows.map((_, i) => i).filter((i) => !onlyBad || !bad || isBad(i) || fixing.includes(i))
  const first = shown.slice(0, 50)

  const buttons = at === 0 ? undefined : at === 1 ? (
    <><Button look="secondary" onClick={() => setAt(0)}>{tr('Back')}</Button><Button disabled={missing.length > 0} onClick={check}>{tr('Check the rows')}</Button></>
  ) : (
    <><Button look="secondary" onClick={() => setAt(1)}>{tr('Back')}</Button><Button disabled={!good.length} onClick={() => { onAdd(good.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.trim()])))); onOpenChange(false) }}>{tr('Add {n}', { n: some(good.length) })}</Button></>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange} trigger={trigger} title={title} size={at === 2 ? 'wide' : 'large'} actions={buttons}>
      <div className="pt-1 pb-6"><Steps label={tr('Import')} steps={[tr('Choose a file'), tr('Match columns'), tr('Check the rows')]} at={at} /></div>
      {at === 0 && (
        <div className="grid gap-5">
          <div
            role="group" aria-label={tr('File')}
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]) }}
            className={cx('grid justify-items-center gap-3 rounded-xl border border-dashed px-4 py-8 text-center', over ? 'border-ink bg-fill' : 'border-edge')}
          >
            <FileCsvIcon size={32} aria-hidden className="text-ink-2" />
            <p>{tr('Drop a CSV file here, or choose one. The first line should name the columns.')}</p>
            <span className="flex flex-wrap justify-center gap-2">
              <Button look="secondary" onClick={() => input.current?.click()}>{tr('Choose a file')}</Button>
              {example && <Button look="quiet" onClick={() => read(example, tr('Example file'))}>{tr('Use an example')}</Button>}
            </span>
            <input ref={input} type="file" accept=".csv,.tsv,.txt,text/csv" aria-label={tr('CSV file')} tabIndex={-1} className="sr-only" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = '' }} />
          </div>
          {problem && <p role="alert" className="flex items-start gap-2 text-bad"><WarningCircleIcon size={18} aria-hidden className="mt-px shrink-0" />{problem}</p>}
          <TextArea label={tr('Or paste rows from a spreadsheet')} rows={4} value={pasted} onChange={setPasted} />
          <Button look="secondary" className="justify-self-end" disabled={!pasted.trim()} onClick={() => read(pasted, tr('Pasted rows'))}>{tr('Use these rows')}</Button>
        </div>
      )}
      {at === 1 && (
        <>
          <p className="pb-4 text-ink-2">{tr('{name} has {n} {x}. Choose which column goes where.', { name, n: count(lines.length), x: lines.length === 1 ? tr('row') : tr('rows') })}</p>
          <ul className="divide-y divide-line border-y border-line">
            {fields.map((f) => {
              const col = map[f.id]
              const seen = col === undefined ? [] : lines.map((l) => l[col] ?? '').filter(Boolean).slice(0, 3)
              return (
                <li key={f.id} className="grid items-center gap-x-4 gap-y-1.5 py-3 sm:grid-cols-[9rem_14rem_minmax(0,1fr)]">
                  <span className="flex items-baseline gap-2"><span className="font-[560]">{f.name}</span>{f.need && <span className="text-[0.8125rem] text-ink-3">{tr('Required')}</span>}</span>
                  <Select
                    hideLabel size="small" label={tr('Column for {name}', { name: f.name })} value={col === undefined ? 'none' : String(col)}
                    options={[{ value: 'none', label: tr('Not in this file') }, ...heads.map((h, i) => ({ value: String(i), label: h || tr('Column {i}', { i: i + 1 }) }))]}
                    // A column can only go to one place, so taking it leaves the other empty.
                    onChange={(v) => setMap((now) => {
                      const next = Object.fromEntries(Object.entries(now).filter(([k, i]) => k !== f.id && String(i) !== v))
                      return v === 'none' ? next : { ...next, [f.id]: Number(v) }
                    })}
                  />
                  <span dir="auto" className="truncate text-ink-2">{seen.join(', ') || (col === undefined ? '' : tr('This column is empty'))}</span>
                </li>
              )
            })}
          </ul>
          {missing.length > 0 && <p role="status" className="pt-3 text-bad">{tr('Choose a column for {x}.', { x: new Intl.ListFormat(locale).format(missing.map((f) => f.name.toLowerCase())) })}</p>}
        </>
      )}
      {at === 2 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
            <p role="status">{tr('{n} ready.', { n: some(good.length) })}{bad > 0 && <span className="text-bad"> {tr('{bad} {x} fixing, or {x2} left out.', { bad: count(bad), x: bad === 1 ? tr('row needs') : tr('rows need'), x2: bad === 1 ? tr('it is') : tr('they are') })}</span>}</p>
            {bad > 0 && <Checkbox checked={onlyBad} onCheckedChange={(on) => setOnlyBad(on)}>{tr('Only rows to fix')}</Checkbox>}
          </div>
          <Table caption={tr('Rows to add')} dense>
            <thead><tr><th scope="col">{tr('Row')}</th>{fields.map((f) => <th key={f.id} scope="col">{f.name}</th>)}</tr></thead>
            <tbody>
              {first.map((i) => (
                <tr key={i} className="align-top">
                  <th scope="row" className="font-[450] tabular-nums text-ink-2">{i + 2}</th>
                  {fields.map((f) => {
                    const wrong = problems[i]?.[f.id]
                    const v = rows[i]?.[f.id] ?? ''
                    const set = (next: string) => {
                      setRows((all) => all.map((r, n) => (n === i ? { ...r, [f.id]: next } : r)))
                      setFixing((all) => (all.includes(i) ? all : [...all, i]))
                    }
                    return (
                      <td key={f.id} className="min-w-32">
                        {wrong || fixing.includes(i)
                          ? <TextField hideLabel size="small" className="min-w-40" label={tr('{name}, row {i}', { name: f.name, i: i + 2 })} autoComplete="off" value={v} error={wrong} onValueChange={set} onBlur={() => f.tidy && v && f.tidy(v) !== v && set(f.tidy(v))} />
                          : <span dir="auto" className="block max-w-52 truncate" title={v}>{v || <span className="text-ink-3">{tr('Empty')}</span>}</span>}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </Table>
          {shown.length > first.length && <p className="pt-3 text-ink-2">{tr('The first {n} of {n2} rows are shown.', { n: first.length, n2: count(shown.length) })}</p>}
        </>
      )}
    </Dialog>
  )
}
