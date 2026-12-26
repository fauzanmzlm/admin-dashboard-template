import { useState } from 'react'
import { today } from '@/demo/data'
import { time } from '@/lib/i18n'
import { longDate, weekday } from '@/lib/dates'
import { RadioPick } from '@/ui/radio'
import { DateTimeField, type Moment, TimeField } from '@/ui/time-field'
import { flag, type Page, pick, text } from '../types'

function One({ label, step, error, disabled }: { label: string; step: number; error: string; disabled: boolean }) {
  const [time, setTime] = useState<string | undefined>('09:30')
  return <TimeField className="w-full max-w-44" label={label} step={step} error={error || undefined} disabled={disabled} value={time} onChange={setTime} />
}

export const page: Page = {
  when: 'Use it when any time will do. If only a few times are free, show those as a radio group.',
  bench: {
    controls: [text('label', 'Label', 'Collection time'), pick('step', 'Minutes apart', ['15', '30', '60'], '30'), text('error', 'Error', ''), flag('disabled', 'Disabled')],
    show: (v) => <One label={String(v.label)} step={Number(v.step)} error={String(v.error)} disabled={!!v.disabled} />,
    code: (v) => `<TimeField label="${v.label}"${v.step === '30' ? '' : ` step={${v.step}}`}${v.error ? ` error="${v.error}"` : ''}${v.disabled ? ' disabled' : ''} value={time} onChange={setTime} />`,
  },
  examples: [
    { show: 'Hours', title: 'From and to', note: 'The second list starts after the first time.' },
    { show: 'Together', title: 'A day and a time', note: 'The workshop is closed at weekends, and open from 08:00 to 17:00.' },
    { show: 'Free', title: 'Only a few are free', note: 'Then a radio group is better, because people see every choice.' },
  ],
  states: [
    { name: 'Normal', show: <TimeField label="Collection time" value="09:30" onChange={() => {}} /> },
    { name: 'Focused', like: 'focused', show: <TimeField label="Collection time" value="09:30" onChange={() => {}} /> },
    { name: 'Error', show: <TimeField error="We open at 08:00" label="Collection time" value="07:00" onChange={() => {}} /> },
    { name: 'Disabled', show: <TimeField disabled label="Collection time" value="09:30" onChange={() => {}} /> },
  ],
  keys: [[['0 to 9'], 'Types a time'], [['↓', '↑'], 'Opens the list and moves through it'], [['Enter'], 'Chooses'], [['Esc'], 'Closes the list']],
  options: [
    ['value, onChange', 'A time such as 09:30. DateTimeField has a day and a time.'],
    ['min, max', 'The first and last time allowed.', 'the whole day'],
    ['step', 'Minutes between the times in the list. Any time can still be typed.', '30'],
    ['day, time', 'Limits for each part, for DateTimeField.', 'no limit'],
  ],
}

export function Hours() {
  const [from, setFrom] = useState<string | undefined>('09:00')
  const [to, setTo] = useState<string | undefined>('17:30')
  return (
    <div className="grid w-full max-w-80 grid-cols-2 gap-3">
      <TimeField label="Opens" value={from} onChange={(time) => { setFrom(time); if (time && to && to <= time) setTo(undefined) }} />
      <TimeField label="Closes" min={from} value={to} onChange={setTo} />
    </div>
  )
}

export function Together() {
  const [when, setWhen] = useState<Moment>({ day: '2026-12-29' })
  return (
    <div className="grid w-full max-w-96 gap-4">
      <DateTimeField
        label="Collect your tiles"
        today={today}
        day={{ min: today, closed: (d) => weekday(d) > 4 || d === '2026-12-25' || d === '2027-01-01', closedNote: 'The workshop is closed that day' }}
        time={{ min: '08:00', max: '17:00' }}
        value={when}
        onChange={setWhen}
      />
      <p role="status" className="text-ink-2">{when.day && when.time ? `${longDate(when.day)} at ${time(when.time)}` : 'Choose a day and a time.'}</p>
    </div>
  )
}

export function Free() {
  const [time, setTime] = useState('10:00')
  return <RadioPick label="Delivery on 30 December" look="chips" value={time} onChange={setTime} options={[{ value: '08:00', label: '08:00, full', disabled: true }, { value: '10:00', label: '10:00' }, { value: '12:00', label: '12:00' }, { value: '16:00', label: '16:00' }]} />
}
