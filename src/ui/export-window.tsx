import { useState } from 'react'
import { count } from '@/lib/format'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import { CheckboxList } from './checkbox-list'
import { Dialog } from './dialog'
import { RadioPick } from './radio'
import { Select } from './select'

export type Which = 'ticked' | 'found' | 'all'
type Props = {
  columns: { id: string; header: string }[]
  /** The columns in view, ticked at first. */
  start: string[]
  /** How many rows each choice has. */
  rows: Record<Which, number>
  onSave: (columns: string[], which: Which, between: ',' | ';') => void
  onClose: () => void
}

/** Asks what should be in the file before it is saved. */
export function ExportWindow({ columns, start, rows, onSave, onClose }: Props) {
  const [chosen, setChosen] = useState(start)
  const [which, setWhich] = useState<Which>(rows.ticked ? 'ticked' : 'found')
  const [between, setBetween] = useState<',' | ';'>(',')
  const options: { value: Which; label: string }[] = [
    ...(rows.ticked ? [{ value: 'ticked' as const, label: tr('The {ticked} you ticked', { ticked: count(rows.ticked) }) }] : []),
    ...(rows.found < rows.all ? [{ value: 'found' as const, label: tr('The {found} that match now', { found: count(rows.found) }) }] : []),
    { value: rows.found < rows.all ? 'all' : 'found', label: tr('All {all}', { all: count(rows.all) }) },
  ]
  return (
    <Dialog
      open title={tr('Export')} onOpenChange={(open) => !open && onClose()}
      actions={
        <>
          <Button look="secondary" onClick={onClose}>{tr('Cancel')}</Button>
          <Button disabled={!chosen.length} onClick={() => { onSave(chosen, which, between); onClose() }}>{tr('Save the file')}</Button>
        </>
      }
    >
      <div className="grid gap-5 pb-1">
        {options.length > 1 && <RadioPick label={tr('Rows')} value={which} onChange={setWhich} options={options} />}
        <CheckboxList all search={columns.length > 10} columns={2} label={tr('Columns')} options={columns.map((c) => ({ value: c.id, label: c.header }))} value={chosen} onChange={setChosen} error={chosen.length ? undefined : tr('Choose at least one.')} />
        <Select label={tr('Made for')} value={between} onChange={setBetween} options={[{ value: ',', label: tr('Most programs, with commas') }, { value: ';', label: tr('Excel in much of Europe, with semicolons') }]} />
      </div>
    </Dialog>
  )
}
