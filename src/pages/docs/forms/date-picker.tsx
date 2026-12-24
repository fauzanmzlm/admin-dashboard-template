import { useState } from 'react'
import { today } from '@/demo/data'
import { addDays, addMonths, longDate, weekday } from '@/lib/dates'
import { Calendar, type Range } from '@/ui/calendar'
import { DateField, DateRange } from '@/ui/date-field'
import { calendar } from '../keys'
import { flag, type Page, text } from '../types'

function Day({ label, error, disabled }: { label: string; error: string; disabled: boolean }) {
  const [day, setDay] = useState<string | undefined>('2026-12-29')
  return <DateField className="w-full max-w-60" label={label} error={error || undefined} disabled={disabled} today={today} value={day} onChange={setDay} />
}

export const page: Page = {
  when: 'Use it for dates close to today, where the weekday matters. For a birthday, start with the years.',
  bench: {
    controls: [text('label', 'Label', 'Delivery day'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <Day label={String(v.label)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<DateField label="${v.label}"${v.error ? ` error="${v.error}"` : ''}${v.disabled ? ' disabled' : ''} value={day} onChange={setDay} />`,
  },
  examples: [
    { show: 'Limits', title: 'With closed days', note: 'Typing a closed day explains why it can’t be used.' },
    { show: 'Report', title: 'A range', note: 'Press the first and last day in either order, or use a quick choice.' },
    { show: 'Birthday', title: 'A birthday', note: 'It asks for the year, then the month, then the day. Typing the date works too.' },
    { show: 'InPage', title: 'A calendar on the page', note: 'Press the month’s name to jump to another month or year. Arrow keys move by day, Page Up and Page Down by month.' },
    { show: 'Numbered', title: 'With week numbers' },
  ],
  states: [
    { name: 'Normal', show: <DateField label="Delivery day" today={today} value="2026-12-29" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <DateField label="Delivery day" today={today} value="2026-12-29" onChange={() => {}} /> },
    { name: 'Error', show: <DateField error="We are closed that day" label="Delivery day" today={today} value="2026-12-29" onChange={() => {}} /> },
    { name: 'Disabled', show: <DateField disabled label="Delivery day" today={today} value="2026-12-29" onChange={() => {}} /> },
  ],
  keys: calendar,
  options: [
    ['value, onChange', 'A date such as 2026-12-28. A range has from and to.'],
    ['min, max', 'The first and last day that can be chosen.', 'no limit'],
    ['closed', 'Gets a day, and returns true when it can’t be chosen.', 'every day is open'],
    ['closedNote', 'Why a closed day can’t be used.', 'That day is not available'],
    ['startWith', 'Use years to ask for the year and month first.', 'the days'],
    ['weekNumbers', 'Adds the number of each week, for Calendar.', 'off'],
    ['shortcuts', 'Ready-made ranges, for DateRange.', 'none'],
    ['today', 'Only for demos and tests.', 'the real date'],
  ],
}

export function Limits() {
  const [day, setDay] = useState<string>()
  // Closed at weekends and for the holidays.
  const closed = (d: string) => weekday(d) > 4 || (d >= '2026-12-25' && d <= '2026-12-27') || d === '2027-01-01'
  return <DateField className="w-full max-w-64" label="Visit the workshop" hint="Monday to Friday, until the end of February" today={today} min={today} max="2027-02-28" closed={closed} closedNote="The workshop is closed that day" value={day} onChange={setDay} />
}

export function Report() {
  const [range, setRange] = useState<Range>({ from: '2026-12-01', to: today })
  const month = '2026-12-01'
  return (
    <DateRange
      className="w-full max-w-72"
      label="Orders from"
      today={today}
      max={today}
      value={range}
      onChange={setRange}
      shortcuts={[
        { label: 'Last 7 days', from: addDays(today, -6), to: today },
        { label: 'Last 30 days', from: addDays(today, -29), to: today },
        { label: 'This month', from: month, to: today },
        { label: 'Last month', from: addMonths(month, -1), to: addDays(month, -1) },
        { label: 'This year', from: '2026-01-01', to: today },
      ]}
    />
  )
}

export function Birthday() {
  const [day, setDay] = useState<string>()
  return <DateField className="w-full max-w-60" label="Date of birth" startWith="years" today={today} max={today} value={day} onChange={setDay} />
}

export function InPage() {
  const [day, setDay] = useState('2026-12-29')
  return (
    <div className="grid justify-items-center gap-4">
      <Calendar label="Glaze day" today={today} value={{ from: day, to: day }} onPick={setDay} />
      <p role="status" className="text-ink-2">{longDate(day)}</p>
    </div>
  )
}

export function Numbered() {
  const [day, setDay] = useState('2026-12-29')
  return <Calendar label="Delivery day" weekNumbers today={today} value={{ from: day, to: day }} onPick={setDay} />
}
