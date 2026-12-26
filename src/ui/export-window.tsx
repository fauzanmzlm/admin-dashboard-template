import { CheckIcon, CopyIcon, FileCsvIcon, FilePdfIcon, FileXlsIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { Checkbox } from './checkbox'
import { Dialog } from './dialog'
import { TextField } from './field'
import { RadioPick } from './radio'
import { Fieldset } from './section'
import { Segments } from './segments'
import { Select } from './select'

export type Which = 'ticked' | 'found' | 'all'
export type Format = 'excel' | 'csv' | 'pdf' | 'copy'
/** What someone chose. The columns come with the names they typed. */
export type Export = { format: Format; which: Which; columns: { id: string; name: string }[]; between: ',' | ';' }
type Props = {
  /** What the table holds, such as "Customers". */
  label: string
  columns: { id: string; header: string }[]
  /** The columns in view, ticked at first. */
  start: string[]
  /** How many rows each choice has. */
  rows: Record<Which, number>
  onSave: (chosen: Export) => void
  onClose: () => void
}

/** Asks what should be in the file, and which kind of file, before it is made. */
export function ExportWindow({ label, columns, start, rows, onSave, onClose }: Props) {
  const [format, setFormat] = useState<Format>('excel')
  const [chosen, setChosen] = useState(start)
  const [names, setNames] = useState<Record<string, string>>({})
  const [which, setWhich] = useState<Which>(rows.ticked ? 'ticked' : 'found')
  const [between, setBetween] = useState<',' | ';'>(',')
  const options: { value: Which; label: string }[] = [
    ...(rows.ticked ? [{ value: 'ticked' as const, label: tr('The {ticked} you ticked', { ticked: count(rows.ticked) }) }] : []),
    ...(rows.found < rows.all ? [{ value: 'found' as const, label: tr('The {found} that match now', { found: count(rows.found) }) }] : []),
    { value: rows.found < rows.all ? 'all' : 'found', label: tr('All {all}', { all: count(rows.all) }) },
  ]
  const every = chosen.length === columns.length
  const notes = {
    excel: tr('A workbook for Excel, Numbers or Google Sheets.'),
    csv: tr('Plain text that other systems can read.'),
    pdf: tr('Opens the print window. Choose "Save as PDF" there.'),
    copy: tr('Paste it into a spreadsheet or an email.'),
  }
  const save = () => {
    onSave({ format, which, between, columns: columns.filter((c) => chosen.includes(c.id)).map((c) => ({ id: c.id, name: names[c.id]?.trim() || c.header })) })
    onClose()
  }
  return (
    <Dialog
      open title={tr('Export {label}', { label: label.toLowerCase() })} onOpenChange={(open) => !open && onClose()}
      actions={
        <>
          <Button look="secondary" onClick={onClose}>{tr('Cancel')}</Button>
          <Button disabled={!chosen.length} onClick={save}><CheckIcon aria-hidden />{tr('Export')}</Button>
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 pb-1">
        <div>
          <Segments
            wide label={tr('Kind of file')} value={format} onChange={setFormat}
            options={[
              { value: 'excel', label: 'Excel', icon: <FileXlsIcon aria-hidden className="max-sm:hidden" /> }, { value: 'csv', label: 'CSV', icon: <FileCsvIcon aria-hidden className="max-sm:hidden" /> },
              { value: 'pdf', label: 'PDF', icon: <FilePdfIcon aria-hidden className="max-sm:hidden" /> }, { value: 'copy', label: tr('Copy'), icon: <CopyIcon aria-hidden className="max-sm:hidden" /> },
            ]}
          />
          <p className="mt-2 text-ink-2">{notes[format]}</p>
        </div>
        {format === 'csv' && <Select label={tr('Made for')} value={between} onChange={setBetween} options={[{ value: ',', label: tr('Most programs, with commas') }, { value: ';', label: tr('Excel set to use semicolons') }]} />}
        {options.length > 1 && <RadioPick label={tr('Rows')} value={which} onChange={setWhich} options={options} />}
        <Fieldset title={tr('Columns')} hint={tr('Type over a name to change it in the file.')}>
          <button type="button" onClick={() => setChosen(every ? [] : columns.map((c) => c.id))} className="w-fit rounded-sm font-[560] underline-offset-4 hover:underline soft:text-link">{every ? tr('Untick all') : tr('Tick all')}</button>
          <ul className="mt-3 grid gap-2.5">
            {columns.map((c) => {
              const on = chosen.includes(c.id)
              return (
                <li key={c.id} className="flex items-center gap-3">
                  <Checkbox aria-label={c.header} checked={on} onCheckedChange={(next) => setChosen(next ? [...chosen, c.id] : chosen.filter((id) => id !== c.id))} />
                  <TextField hideLabel label={tr('Name for {header}', { header: c.header })} autoComplete="off" className="min-w-0 flex-1" disabled={!on} value={names[c.id] ?? c.header} onValueChange={(v) => setNames({ ...names, [c.id]: v })} />
                </li>
              )
            })}
          </ul>
          {!chosen.length && <p role="alert" className="mt-3 text-[0.8125rem] text-bad">{tr('Tick at least one column.')}</p>}
        </Fieldset>
      </div>
    </Dialog>
  )
}
