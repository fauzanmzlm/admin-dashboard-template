import { AlertDialog as Base } from '@base-ui/react/alert-dialog'
import { type FormEvent, type ReactNode, type RefObject, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cx } from '@/lib/cx'
import { tr } from '@/lib/i18n'
import { Button, type ButtonProps } from './button'
import { TextField } from './field'

export type AlertKind = 'good' | 'warning' | 'bad' | 'info' | 'question'
type Words = string | { title: string; detail?: string }
type Choice = { id: string; label: string; look?: ButtonProps['look'] }

type Look = {
  detail?: string
  kind?: AlertKind
  /** A picture in place of the icon. */
  art?: ReactNode
}
type Work<T = unknown> = {
  /** Runs when people say yes. The box waits for it, and offers another try if it throws. */
  work: () => Promise<T>
  /** Shown when the work is done. Without it, the box closes. */
  done?: Words
  failed?: Words
}
type Field = {
  label: string
  hint?: string
  start?: string
  /** Returns what is wrong with the answer, or nothing when it is fine. */
  check?: (answer: string) => string | undefined
}
type Item = Look & Partial<Work> & {
  id: number
  title: string
  /** The main one last. */
  choices: Choice[]
  no?: string
  /** Puts the focus on the way out, so Enter can't do harm. */
  danger?: boolean
  closeIn?: number
  field?: Field
  settle: (answer?: string) => void
}

// Alerts wait here for their turn. The first one is on the screen.
let waiting: Item[] = []
let last = 0
const listeners = new Set<() => void>()
const change = (next: Item[]) => {
  waiting = next
  for (const tell of listeners) tell()
}
const listen = (run: () => void) => {
  listeners.add(run)
  return () => void listeners.delete(run)
}
const show = (item: Omit<Item, 'id' | 'settle'>) => new Promise<string | undefined>((settle) => change([...waiting, { ...item, id: ++last, settle }]))

/** Says one thing and waits until it is closed: await tell('Order sent') */
export async function tell(title: string, { button = 'OK', kind = 'good', ...rest }: Look & { button?: string; /** Closes by itself after this many seconds. */ closeIn?: number } = {}) {
  await show({ title, kind, choices: [{ id: 'yes', label: button }], ...rest })
}

/** Asks before doing something: if (await ask('Delete this order?', { yes: 'Delete order', danger: true })) … */
export async function ask(title: string, { yes = tr('Yes'), no = tr('Cancel'), danger, kind = danger ? 'warning' : 'question', ...rest }: Look & Partial<Work> & { yes?: string; no?: string; danger?: boolean } = {}) {
  return (await show({ title, kind, no, danger, choices: [{ id: 'yes', label: yes, look: danger ? 'danger' : 'primary' }], ...rest })) === 'yes'
}

/** Offers a few ways on, the main one last. Gives back the id of the one pressed, or nothing. */
export const choose = <Id extends string>(title: string, { no = tr('Cancel'), kind = 'question', ...rest }: Look & { choices: (Choice & { id: Id })[]; no?: string }) =>
  show({ title, kind, no, ...rest }) as Promise<Id | undefined>

/** Asks for a short answer. Gives back the text, or nothing if people cancel. */
export const askText = (title: string, { label, hint, start, check, yes = 'OK', no = tr('Cancel'), danger, kind = danger ? 'warning' : 'question', ...rest }: Look & Field & { yes?: string; no?: string; danger?: boolean }) =>
  show({ title, kind, no, danger, field: { label, hint, start, check }, choices: [{ id: 'yes', label: yes, look: danger ? 'danger' : 'primary' }], ...rest })

const marks: Record<AlertKind, { tone: string; ring: ReactNode; lines?: string; dot?: number }> = {
  good: { tone: 'text-good', ring: <circle cx="24" cy="24" r="20" pathLength="1" />, lines: 'M15.5 24.8l6 6 11.5-13' },
  bad: { tone: 'text-bad', ring: <circle cx="24" cy="24" r="20" pathLength="1" />, lines: 'M17.5 17.5l13 13M30.5 17.5l-13 13' },
  warning: { tone: 'text-warn', ring: <path d="M24 5.5l20 35.5H4z" pathLength="1" />, lines: 'M24 19v10.5', dot: 35 },
  info: { tone: 'text-chart-1', ring: <circle cx="24" cy="24" r="20" pathLength="1" />, lines: 'M24 22.5V33', dot: 15.5 },
  question: { tone: 'text-ink', ring: <circle cx="24" cy="24" r="20" pathLength="1" />, lines: 'M18.8 19.4a5.3 5.3 0 1 1 8.3 4.3c-2.1 1.4-3.1 2.4-3.1 4.6', dot: 34 },
}

/** Draws itself once, the outline first. */
function Mark({ kind }: { kind: AlertKind }) {
  const { tone, ring, lines, dot } = marks[kind]
  return (
    <svg viewBox="0 0 48 48" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-mark={kind} className={tone}>
      <g className="*:draw">{ring}</g>
      {/* Each stroke is its own path, so all of them draw at the same time. */}
      <g className="*:draw *:[animation-delay:220ms]">{lines?.split(/(?=M)/).map((d) => <path key={d} d={d} pathLength="1" />)}</g>
      {dot && <circle cx="24" cy={dot} r="1.8" fill="currentColor" stroke="none" className="dot-in" />}
    </svg>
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
  const wide = many ? 'grow sm:basis-24' : 'grow basis-24'
  const buttons = (
    <div className={cx('mt-6 flex w-full gap-2', many ? 'flex-col-reverse sm:flex-row' : 'flex-row flex-wrap')}>
      {no && <Button ref={out} look="secondary" size="large" className={wide} disabled={stage === 'busy'} onClick={() => close()}>{no}</Button>}
      {choices.map((c, i) => {
        const isMain = i === choices.length - 1
        return (
          <Button
            key={c.id} ref={isMain ? main : undefined} size="large" className={wide} look={c.look ?? (isMain ? 'primary' : 'secondary')}
            busy={stage === 'busy'} type={item.field ? 'submit' : 'button'} onClick={item.field ? undefined : () => void press(c.id)}
          >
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

/** Goes once around the app, in src/main.tsx. */
export function CenterAlerts() {
  const item = useSyncExternalStore(listen, () => waiting[0])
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
      onOpenChangeComplete={(open) => !open && leaving && change(waiting.filter((i) => i !== leaving))}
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
