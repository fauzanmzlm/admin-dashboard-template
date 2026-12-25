/** Who has a say in an application. One person writes it, another checks it, and a third decides. */
export type Seat = 'applicant' | 'officer' | 'manager'
export type State = 'Draft' | 'Being checked' | 'Sent back' | 'Waiting for a decision' | 'Approved' | 'Turned down' | 'Withdrawn'
export type Step = 'send' | 'withdraw' | 'pass' | 'return' | 'approve' | 'reject' | 'recheck'

/** Every step that exists. Anything that is not in this list can't happen, so change the rules here. */
const steps: Record<Step, { by: Seat; from: State[]; to: State; /** Has to say why. */ why?: boolean }> = {
  send: { by: 'applicant', from: ['Draft', 'Sent back'], to: 'Being checked' },
  withdraw: { by: 'applicant', from: ['Being checked', 'Sent back', 'Waiting for a decision'], to: 'Withdrawn' },
  pass: { by: 'officer', from: ['Being checked'], to: 'Waiting for a decision' },
  return: { by: 'officer', from: ['Being checked'], to: 'Sent back', why: true },
  approve: { by: 'manager', from: ['Waiting for a decision'], to: 'Approved' },
  reject: { by: 'manager', from: ['Waiting for a decision'], to: 'Turned down', why: true },
  recheck: { by: 'manager', from: ['Waiting for a decision'], to: 'Being checked', why: true },
}

export type Past = { step: Step; who: string; day: string; time: string; note?: string }
type Flowing = { state: State; applicant: string; past: Past[] }

/** Nobody checks or decides on something they wrote or checked themselves. */
export function mayTake(step: Step, a: Flowing, seat: Seat, who: string) {
  const rule = steps[step]
  if (rule.by !== seat || !rule.from.includes(a.state)) return false
  if (seat === 'applicant') return a.applicant === who
  const checked = a.past.findLast((p) => p.step === 'pass')?.who
  return a.applicant !== who && (seat !== 'manager' || checked !== who)
}
export const needsWhy = (step: Step) => !!steps[step].why

/** The application after a step, with the step added to its history. Your server has to check the same rules. */
export function take<A extends Flowing>(a: A, step: Step, seat: Seat, past: Omit<Past, 'step'>): A {
  if (!mayTake(step, a, seat, past.who)) throw new Error(`${seat} can't ${step} this`)
  if (needsWhy(step) && !past.note?.trim()) throw new Error(`${step} needs a reason`)
  return { ...a, state: steps[step].to, past: [...a.past, { ...past, step }] }
}

export const isOver = (state: State) => state === 'Approved' || state === 'Turned down' || state === 'Withdrawn'
/** Whose move it is. */
export const turnOf = (state: State): Seat | undefined =>
  state === 'Being checked' ? 'officer' : state === 'Waiting for a decision' ? 'manager' : state === 'Draft' || state === 'Sent back' ? 'applicant' : undefined
