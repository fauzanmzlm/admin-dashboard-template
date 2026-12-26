import { useState } from 'react'
import { today } from '@/demo/data'
import type { Period } from '@/lib/dates'
import type { Range } from '@/ui/calendar'
import { PeriodField, PeriodRange } from '@/ui/period-field'
import { PeriodGrid } from '@/ui/period-grid'
import { flag, type Page, pick, text } from '../types'

const labels: Record<Period, string> = { week: 'Kiln week', month: 'Report month', quarter: 'Sales quarter', year: 'Accounts for' }

function One({ unit, error, steps, disabled }: { unit: Period; error: string; steps: boolean; disabled: boolean }) {
  const [day, setDay] = useState<string>()
  return <PeriodField className="w-full max-w-80" label={labels[unit]} unit={unit} steps={steps} error={error || undefined} disabled={disabled} today={today} value={day} onChange={setDay} />
}

export const page: Page = {
  when: 'Use it when the exact day doesn’t matter, as in reports, invoices and planning. When it does, use the date picker.',
  bench: {
    controls: [pick('unit', 'Choose a', ['month', 'year', 'quarter', 'week']), flag('steps', 'Before and after'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <One key={String(v.unit)} unit={v.unit as Period} steps={!!v.steps} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<PeriodField label="${labels[v.unit as Period]}" unit="${v.unit}"${v.steps ? ' steps' : ''}${v.error ? ` error="${v.error}"` : ''}${v.disabled ? ' disabled' : ''} value={day} onChange={setDay} />`,
  },
  examples: [
    { show: 'Month', title: 'A month', note: 'Press the year at the top to jump further.' },
    { show: 'Year', title: 'A year' },
    { show: 'Quarter', title: 'A quarter', note: 'Quarters after this one can’t be chosen yet.' },
    { show: 'Week', title: 'A week', note: 'Press any day to take its whole week.' },
    { show: 'Months', title: 'Several months', note: 'Press the first and last month, in either order.' },
    { show: 'InPage', title: 'On the page' },
  ],
  states: [
    { name: 'Normal', show: <PeriodField unit="month" label="Report month" today={today} value="2026-12-01" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <PeriodField unit="month" label="Report month" today={today} value="2026-12-01" onChange={() => {}} /> },
    { name: 'Error', show: <PeriodField error="Not ready yet" unit="month" label="Report month" today={today} value="2026-12-01" onChange={() => {}} /> },
    { name: 'Disabled', show: <PeriodField disabled unit="month" label="Report month" today={today} value="2026-12-01" onChange={() => {}} /> },
  ],
  keys: [[['←', '→', '↑', '↓'], 'Moves through the months or years'], [['Page Up', 'Page Down'], 'The year before or after'], [['Enter'], 'Chooses'], [['Esc'], 'Closes it']],
  options: [
    ['unit', 'What people choose: week, month, quarter or year. PeriodRange has no week.'],
    ['value, onChange', 'The first day of the chosen one, such as 2026-12-01. A range has the first and last day.'],
    ['steps', 'Adds buttons for the one before and the one after.', 'off'],
    ['min, max', 'The first and last day that can be part of a choice.', 'no limit'],
    ['hint, error', 'A line under the field.', 'none'],
    ['today', 'Only for demos and tests.', 'the real date'],
  ],
}

export function Month() {
  const [month, setMonth] = useState('2026-12-01')
  return <PeriodField className="w-full max-w-72" label="Sales for" unit="month" steps max={today} today={today} value={month} onChange={setMonth} />
}

export function Year() {
  const [year, setYear] = useState<string>()
  return <PeriodField className="w-full max-w-60" label="Year the shop opened" unit="year" max={today} today={today} value={year} onChange={setYear} />
}

export function Quarter() {
  const [quarter, setQuarter] = useState('2026-07-01')
  return <PeriodField className="w-full max-w-60" label="Sales report" hint="Ready in the month after the quarter ends" unit="quarter" max={today} today={today} value={quarter} onChange={setQuarter} />
}

export function Week() {
  const [week, setWeek] = useState('2026-12-28')
  return <PeriodField className="w-full max-w-96" label="Kiln plan" unit="week" steps today={today} value={week} onChange={setWeek} />
}

export function Months() {
  const [range, setRange] = useState<Range>({ from: '2026-04-01', to: '2026-09-30' })
  return <PeriodRange className="w-full max-w-80" label="Compare" unit="month" max={today} today={today} value={range} onChange={setRange} />
}

export function InPage() {
  const [month, setMonth] = useState('2027-02-01')
  return (
    <div className="w-72">
      <PeriodGrid unit="month" label="Month of the glaze course" min={today} today={today} value={{ from: month }} onPick={setMonth} />
    </div>
  )
}
