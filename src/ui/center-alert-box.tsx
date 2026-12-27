import { AlertDialog as Base } from '@base-ui/react/alert-dialog'
import { CheckIcon, XIcon } from '@phosphor-icons/react'
import { type FormEvent, type RefObject, useEffect, useRef, useState } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button } from './button'
import type { AlertKind, Item, Words } from './center-alert'
import { TextField } from './field'

const marks: Record<AlertKind, { tone: string; lines: string; dot?: number }> = {
  good: { tone: 'bg-good-fill text-good', lines: 'M13 25l7.5 7.5L35 16' },
  bad: { tone: 'bg-bad-fill text-bad', lines: 'M15 15l18 18M33 15L15 33' },
  warning: { tone: 'bg-warn-fill text-warn', lines: 'M24 7l18.5 32h-37zM24 19v9', dot: 33.5 },
  info: { tone: 'bg-chart-1/12 text-chart-1', lines: 'M24 21.5V36', dot: 13 },
  question: { tone: 'bg-fill-strong text-ink', lines: 'M17 18.2a7 7 0 1 1 10.9 5.8c-2.7 1.8-3.9 3-3.9 5.8', dot: 36 },
  delete: { tone: 'bg-bad-fill text-bad', lines: 'M9 14h30M18 14v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M13 14l1.4 22.3a3.5 3.5 0 0 0 3.5 3.2h12.2a3.5 3.5 0 0 0 3.5-3.2L35 14M20.5 21v11.5M27.5 21v11.5' },
}

/** Draws itself once, in a pale circle. */
function Mark({ kind }: { kind: AlertKind }) {
  const { tone, lines, dot } = marks[kind]
  return (
    <span data-mark={kind} className={cx('grid size-16 shrink-0 place-items-center rounded-full', tone)}>
      <svg viewBox="0 0 48 48" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Each stroke is its own path, so all of them draw at the same time. */}
        <g className="*:draw">{lines.split(/(?=M)/).map((d) => <path key={d} d={d} pathLength="1" />)}</g>
        {dot && <circle cx="24" cy={dot} r="2" fill="currentColor" stroke="none" className="dot-in" />}
      </svg>
    </span>
  )
}

/** The time left. Pointing at the box, or touching it, holds it. */
function TimeLeft({ seconds, box, over }: { seconds: number; box: RefObject<HTMLElement | null>; over: () => void }) {
  const bar = useRef<HTMLDivElement>(null)
  const end = useRef(over)
  useEffect(() => {
    end.current = over
  })
  useEffect(() => {
    const [line, around] = [bar.current, box.current]
    if (!line || !around) return
    const run = line.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: seconds * 1000, fill: 'forwards' })
    run.onfinish = () => end.current()
    const [hold, go] = [() => run.pause(), () => run.play()]
    around.addEventListener('pointerenter', hold)
    around.addEventListener('pointerleave', go)
    return () => {
      run.onfinish = null
      run.cancel()
      around.removeEventListener('pointerenter', hold)
      around.removeEventListener('pointerleave', go)
    }
  }, [seconds, box])
  return <div ref={bar} data-time-left className="absolute inset-x-0 bottom-0 h-1 origin-left bg-ink rtl:origin-right" />
}

const said = (words: Words) => (typeof words === 'string' ? { title: words } : words)

function Box({ item, close, setBusy }: { item: Item; close: (answer?: string) => void; setBusy: (busy: boolean) => void }) {
  const [stage, setStage] = useState<'asking' | 'busy' | 'done' | 'failed'>('asking')
  const [answer, setAnswer] = useState(item.field?.start ?? '')
  const [error, setError] = useState<string>()
  const box = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLButtonElement>(null)
  const out = useRef<HTMLButtonElement>(null)

  const over = stage === 'done' || stage === 'failed'
  const { title, detail }: { title: string; detail?: string } = stage === 'done' ? said(item.done ?? '') : stage === 'failed' ? said(item.failed ?? tr('That didn\'t work')) : item
  const kind = stage === 'done' ? 'good' : stage === 'failed' ? 'bad' : item.kind
  const choices = stage === 'done' ? [{ id: 'yes', label: tr('OK') }] : stage === 'failed' ? [{ id: 'yes', label: tr('Try again') }] : item.choices
  const no = stage === 'done' ? undefined : item.no

  // The button that was pressed has changed, so the focus moves to the one that takes its place.
  useEffect(() => {
    if (over) main.current?.focus()
  }, [over])

  const press = async (id: string) => {
    if (stage === 'done') return close('yes')
    if (item.field) {
      const wrong = item.field.check?.(answer.trim())
      setError(wrong)
      if (wrong) return box.current?.querySelector('input')?.focus()
      return close(answer.trim())
    }
    if (!item.work) return close(id)
    setStage('busy')
    setBusy(true)
    try {
      await item.work()
      setBusy(false)
      if (item.done) setStage('done')
      else close('yes')
    } catch {
      setBusy(false)
      setStage('failed')
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    // A form around the page would hear this too.
    e.stopPropagation()
    void press('yes')
  }

  const many = choices.length > 1
  const wide = many ? 'grow sm:basis-24' : 'min-w-fit flex-1'
  const buttons = (
    <div className={cx('mt-6 flex w-full gap-2', many ? 'flex-col-reverse sm:flex-row' : 'flex-row flex-wrap')}>
      {no && <Button ref={out} look="secondary" size="large" className={wide} disabled={stage === 'busy'} onClick={() => close()}>{!many && <XIcon aria-hidden weight="bold" className="text-ink-3" />}{no}</Button>}
      {choices.map((c, i) => {
        const isMain = i === choices.length - 1
        return (
          <Button
            key={c.id} ref={isMain ? main : undefined} size="large" className={wide} look={c.look === 'danger' ? 'erase' : c.look ?? (isMain ? 'primary' : 'secondary')}
            busy={stage === 'busy'} type={item.field ? 'submit' : 'button'} onClick={item.field ? undefined : () => void press(c.id)}
          >
            {no && !many && stage !== 'busy' && <CheckIcon aria-hidden weight="bold" />}
            {c.label}
          </Button>
        )
      })}
    </div>
  )

  return (
    <Base.Popup
      ref={box}
      initialFocus={() => (item.field ? box.current?.querySelector('input') : item.danger && out.current ? out.current : main.current) ?? true}
      className="relative flex max-h-full w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-pop shadow-pop outline-none transition-[opacity,scale] duration-200 ease-out data-ending-style:scale-97 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0"
    >
      {no && (
        <Button look="quiet" icon aria-label={tr('Close')} disabled={stage === 'busy'} className="absolute end-3 top-3 z-1 text-ink-3" onClick={() => close()}><XIcon aria-hidden /></Button>
      )}
      <div className="flex min-h-0 flex-col items-center overflow-y-auto p-6 pt-8 text-center">
        {(over || !item.art) && kind ? <Mark key={kind} kind={kind} /> : item.art}
        <div aria-live="polite" className="mt-5 max-w-full wrap-anywhere">
          <Base.Title className="text-xl font-[560] text-balance">{title}</Base.Title>
          {detail && <Base.Description className="mt-1.5 text-ink-2 text-pretty">{detail}</Base.Description>}
        </div>
        {item.field ? (
          <form onSubmit={submit} noValidate className="mt-5 w-full text-start">
            <TextField label={item.field.label} hint={item.field.hint} error={error} autoComplete="off" autoCapitalize="none" value={answer} onValueChange={(v) => { setAnswer(v); setError(undefined) }} />
            {buttons}
          </form>
        ) : buttons}
      </div>
      {item.closeIn && <TimeLeft seconds={item.closeIn} box={box} over={() => close()} />}
    </Base.Popup>
  )
}

/** Shows the alert whose turn it is. */
export function CenterAlertBox({ item, remove }: { item?: Item; remove: (item: Item) => void }) {
  const [leaving, setLeaving] = useState<Item>()
  const busy = useRef(false)
  const close = (answer?: string) => {
    if (!item || busy.current || leaving === item) return
    setLeaving(item)
    item.settle(answer)
  }
  return (
    <Base.Root
      open={!!item && leaving !== item}
      onOpenChange={(open) => !open && close()}
      onOpenChangeComplete={(open) => !open && leaving && remove(leaving)}
    >
      <Base.Portal>
        <Base.Backdrop forceRender className="fixed inset-0 z-50 bg-black/35 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 dark:bg-black/60" />
        <Base.Viewport className="fixed inset-0 z-50 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center p-4">
          {item && <Box key={item.id} item={item} close={close} setBusy={(b) => { busy.current = b }} />}
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  )
}
