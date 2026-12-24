import { useEffect, useRef, useState } from 'react'
import { Button } from '@/ui/button'
import { Checkbox } from '@/ui/checkbox'
import { TextArea } from '@/ui/field'
import { Progress } from '@/ui/progress'
import { RadioPick } from '@/ui/radio'
import { Rating } from '@/ui/rating'
import type { Page } from '../types'

export const page: Page = {
  when: 'Keep it under a minute, and let people skip anything. Start with a question that is easy to answer. If you will not act on an answer, do not ask for it.',
  examples: [{ show: 'AfterDelivery', title: 'After a delivery', note: 'Low marks open one more question.', wide: true }],
}

const start = { stars: undefined as number | undefined, broken: '', liked: [] as string[], words: '' }
const questions = ['How did the tiles arrive?', 'Did any arrive broken?', 'What did you like?', 'What should we do better?']
const things = ['The colours', 'The packing', 'The driver', 'The price']

export function AfterDelivery() {
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const [a, setA] = useState(start)
  const [at, setAt] = useState(0)
  const set = (part: Partial<typeof start>) => setA({ ...a, ...part })
  const go = (to: number) => {
    moved.current = true
    setAt(to)
  }
  // Screen readers hear the new question, and the keyboard starts at the top of it.
  useEffect(() => {
    if (moved.current) heading.current?.focus()
  }, [at])

  // Broken tiles are only worth asking about after a low mark.
  const asked = questions.map((_, i) => i).filter((i) => i !== 1 || (a.stars !== undefined && a.stars < 4))
  const place = asked.indexOf(at)
  const answered = [a.stars !== undefined, a.broken !== '', a.liked.length > 0, a.words.trim() !== ''][at]

  if (at === questions.length)
    return (
      <div className="mx-auto grid min-h-72 max-w-md content-center justify-items-start gap-3">
        <h3 ref={heading} tabIndex={-1} className="text-xl font-[540] tracking-tight outline-none">Thank you, that helps</h3>
        <p className="text-ink-2">{a.broken === 'yes' ? 'We will send new tiles for the broken ones. Look out for an email today.' : 'We read every answer on Monday morning.'}</p>
        <Button look="secondary" className="mt-2" onClick={() => { setA(start); go(0) }}>Answer again</Button>
      </div>
    )

  return (
    <form
      className="mx-auto grid min-h-72 max-w-md grid-rows-[auto_1fr_auto] gap-7"
      onSubmit={(e) => {
        e.preventDefault()
        go(asked[place + 1] ?? questions.length)
      }}
    >
      <Progress label={`Question ${place + 1} of ${asked.length}`} value={((place + 1) / asked.length) * 100} />
      <div className="grid content-start gap-5">
        <h3 ref={heading} tabIndex={-1} className="text-xl font-[540] tracking-tight outline-none">{questions[at]}</h3>
        {at === 0 && <Rating hideLabel label="How did the tiles arrive?" value={a.stars} onChange={(stars) => set({ stars })} />}
        {at === 1 && <RadioPick hideLabel label="Did any arrive broken?" value={a.broken || undefined} onChange={(broken) => set({ broken })} options={[{ value: 'yes', label: 'Yes', note: 'We send new ones, no photos needed' }, { value: 'no', label: 'No' }]} />}
        {at === 2 && (
          <div role="group" aria-label="What did you like?" className="grid gap-3">
            {things.map((t) => <Checkbox key={t} checked={a.liked.includes(t)} onCheckedChange={(on) => set({ liked: on ? [...a.liked, t] : a.liked.filter((x) => x !== t) })}>{t}</Checkbox>)}
          </div>
        )}
        {at === 3 && <TextArea hideLabel label="What should we do better?" rows={4} value={a.words} onChange={(words) => set({ words })} />}
      </div>
      <div className="flex justify-between gap-3">
        {place > 0 ? <Button look="quiet" onClick={() => go(asked[place - 1] ?? 0)}>Back</Button> : <span />}
        <Button type="submit" look={answered ? 'primary' : 'secondary'}>{answered ? (at === 3 ? 'Send' : 'Next') : 'Skip'}</Button>
      </div>
    </form>
  )
}
