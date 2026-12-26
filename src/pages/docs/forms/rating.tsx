import { useState } from 'react'
import { TextArea } from '@/ui/field'
import { Rating, Stars } from '@/ui/rating'
import { oneOf } from '../keys'
import { flag, type Page, text } from '../types'

function Try({ label, disabled }: { label: string; disabled: boolean }) {
  const [stars, setStars] = useState<number | undefined>(4)
  return <Rating label={label} disabled={disabled} value={stars} onChange={setStars} />
}

export const page: Page = {
  when: 'Use it for one quick opinion. Ask for words afterwards, and only when they help you. To compare several things, use a table of choices.',
  bench: {
    controls: [text('label', 'Label', 'How was the delivery?'), flag('disabled', 'Disabled')],
    show: (v) => <Try label={String(v.label)} disabled={!!v.disabled} />,
    code: (v) => `<Rating label="${v.label}"${v.disabled ? ' disabled' : ''} value={stars} onChange={setStars} />`,
  },
  examples: [
    { show: 'WithWords', title: 'Ask why after a low score', note: 'Give two stars or fewer to see the question.' },
    { show: 'Score', title: 'Showing a score', note: 'Down to part of a star. It is read out as one sentence.' },
  ],
  states: [
    { name: 'Empty', show: <Rating label="Delivery" value={undefined} onChange={() => {}} /> },
    { name: 'Chosen', show: <Rating label="Delivery" value={4} onChange={() => {}} /> },
    { name: 'Error', show: <Rating label="Delivery" value={undefined} error="Give at least one star" onChange={() => {}} /> },
    { name: 'Disabled', show: <Rating label="Delivery" disabled value={3} onChange={() => {}} /> },
  ],
  keys: oneOf,
  options: [
    ['value, onChange', 'How many stars, from 1.'],
    ['words', 'What each star means. Its length sets how many there are.', 'Bad, Poor, Fine, Good, Great'],
    ['Stars', 'Only shows a score, such as 4.6.'],
  ],
}

export function WithWords() {
  const [stars, setStars] = useState<number>()
  const [why, setWhy] = useState('')
  return (
    <div className="grid w-full max-w-sm gap-4">
      <Rating label="How did the tiles arrive?" value={stars} onChange={setStars} words={['All broken', 'Many broken', 'A few chips', 'Fine', 'Perfect']} />
      {stars !== undefined && stars < 3 && <TextArea label="What happened?" hint="We send new ones for whatever broke" rows={2} value={why} onChange={setWhy} />}
    </div>
  )
}

export function Score() {
  return (
    <ul className="grid gap-3">
      {([['Kinta arc', 4.8, 212], ['Sireh leaf', 4.3, 96], ['Senja split', 3.5, 41]] as const).map(([name, score, people]) => (
        <li key={name} className="flex items-center gap-3"><span className="w-24 font-[560]">{name}</span><Stars value={score} /><span className="text-ink-2">{score} from {people} people</span></li>
      ))}
    </ul>
  )
}
