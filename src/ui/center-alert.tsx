import { lazy, type ReactNode, useSyncExternalStore } from 'react'
import { tr } from '@/lib/i18n'
import type { ButtonProps } from './button'
import { Later } from './later'

export type AlertKind = 'good' | 'warning' | 'bad' | 'info' | 'question' | 'delete'
export type Words = string | { title: string; detail?: string }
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
export type Item = Look & Partial<Work> & {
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
export async function ask(title: string, { yes = tr('Yes'), no = tr('Cancel'), danger, kind = danger ? 'delete' : 'question', detail = danger ? tr('Are you sure you want to do this?') : undefined, ...rest }: Look & Partial<Work> & { yes?: string; no?: string; danger?: boolean } = {}) {
  return (await show({ title, kind, detail, no, danger, choices: [{ id: 'yes', label: yes, look: danger ? 'danger' : 'primary' }], ...rest })) === 'yes'
}

/** Offers a few ways on, the main one last. Gives back the id of the one pressed, or nothing. */
export const choose = <Id extends string>(title: string, { no = tr('Cancel'), kind = 'question', ...rest }: Look & { choices: (Choice & { id: Id })[]; no?: string }) =>
  show({ title, kind, no, ...rest }) as Promise<Id | undefined>

/** Asks for a short answer. Gives back the text, or nothing if people cancel. */
export const askText = (title: string, { label, hint, start, check, yes = 'OK', no = tr('Cancel'), danger, kind = danger ? 'warning' : 'question', ...rest }: Look & Field & { yes?: string; no?: string; danger?: boolean }) =>
  show({ title, kind, no, danger, field: { label, hint, start, check }, choices: [{ id: 'yes', label: yes, look: danger ? 'danger' : 'primary' }], ...rest })

const Box = lazy(async () => ({ default: (await import('./center-alert-box')).CenterAlertBox }))

/** Goes once around the app, in src/app.tsx. The box itself downloads with the first alert. */
export function CenterAlerts() {
  const item = useSyncExternalStore(listen, () => waiting[0])
  return <Later when={!!item}><Box item={item} remove={(gone) => change(waiting.filter((i) => i !== gone))} /></Later>
}
