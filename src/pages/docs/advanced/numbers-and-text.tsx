import { ArrowClockwiseIcon, StopIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { shipped } from '@/demo/data'
import { Tile } from '@/demo/tiles'
import { count, price } from '@/lib/format'
import { Button } from '@/ui/button'
import { CountUp, Rolling } from '@/ui/figures'
import { Stepper } from '@/ui/stepper'
import { Written } from '@/ui/written'
import type { Page } from '../types'

export const page: Page = {
  when: 'Roll digits when someone’s own change moves a total. Count up once, for a result worth a moment, and never on a dashboard people open every day. Write text out only when it really arrives bit by bit.',
  examples: [
    { show: 'Price', title: 'Digits that roll', note: 'Only the digits that change move. The basket in the shop page uses this.' },
    { show: 'Year', title: 'Count to a result' },
    { show: 'Answer', title: 'Text as it is written', note: 'The room for it is kept from the start, so nothing below jumps. Screen readers get the whole answer at once.' },
  ],
  options: [
    ['Rolling', 'Takes a value, and format to write it as money or anything else.'],
    ['CountUp', 'Takes a value, from, format, and duration in thousandths of a second.', 'from 0, in just under a second'],
    ['Written', 'Takes text, speed in words a second, and whole to show the rest at once.', '18 words a second'],
  ],
}

export function Price() {
  const [boxes, setBoxes] = useState(8)
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
      <Tile id="alfama" size={72} className="rounded-xl" />
      <Stepper label="Boxes" min={1} max={99} value={boxes} onChange={setBoxes} />
      <p><span className="text-ink-2">Total</span><br /><Rolling value={boxes * 137.5} format={price} className="text-2xl font-[560] tracking-tight" /></p>
    </div>
  )
}

export function Year() {
  const [again, setAgain] = useState(0)
  return (
    <div className="grid justify-items-center gap-5 text-center">
      <p><CountUp key={again} value={shipped.reduce((all, m) => all + m.tiles, 0)} format={count} className="text-4xl font-[560] tracking-tight" /><br /><span className="text-ink-2">tiles left the workshop in 2026</span></p>
      <Button look="secondary" size="small" onClick={() => setAgain(again + 1)}><ArrowClockwiseIcon aria-hidden />Count again</Button>
    </div>
  )
}

const answer = 'Kiln 2 is free from 15:45 today, so Tejo leaf could go in then. It needs 1,180 °C and a little over eight hours, which means it would be ready to unload just after midnight. If you would rather unload in the morning, start it at 22:00 instead.'

export function Answer() {
  const [turn, setTurn] = useState(0)
  const [whole, setWhole] = useState(false)
  const [done, setDone] = useState(false)
  return (
    <div className="w-full max-w-lg">
      <p className="ms-auto w-fit rounded-2xl bg-fill px-4 py-2.5">When can I fire the green tiles?</p>
      <Written key={turn} text={answer} whole={whole} onDone={() => setDone(true)} className="mt-5 leading-relaxed" />
      <div className="mt-4">
        {done
          ? <Button look="secondary" size="small" onClick={() => { setTurn(turn + 1); setWhole(false); setDone(false) }}><ArrowClockwiseIcon aria-hidden />Write it again</Button>
          : <Button look="secondary" size="small" onClick={() => setWhole(true)}><StopIcon aria-hidden />Show it all</Button>}
      </div>
    </div>
  )
}
