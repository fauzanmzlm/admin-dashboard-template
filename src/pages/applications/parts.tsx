import { CheckIcon, PaperPlaneTiltIcon, PencilSimpleIcon, ArrowUUpLeftIcon, StampIcon, XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { type Application, dueOn, seat, seats } from '@/demo/applications'
import { today } from '@/demo/data'
import { isOver, type Seat, type State, type Step } from '@/lib/approvals'
import { daysBetween } from '@/lib/dates'
import { useAccess } from '@/lib/access'
import { tr } from '@/lib/i18n'
import { Badge } from '@/ui/badge'
import { Segments } from '@/ui/segments'

const tones = { Approved: 'good', 'Turned down': 'bad', 'Sent back': 'warn' } as const
export const StateBadge = ({ state }: { state: State }) => <Badge dot tone={tones[state as keyof typeof tones] ?? 'plain'}>{tr(state)}</Badge>

/** The words for a step: on its button, and in the history afterwards. */
export const stepWords: Record<Step, { button: string; past: string; icon: ReactNode; ask?: string; label?: string }> = {
  send: { button: tr('Send'), past: tr('Sent'), icon: <PaperPlaneTiltIcon /> },
  withdraw: { button: tr('Withdraw'), past: tr('Withdrawn'), icon: <XIcon />, ask: tr('Withdraw this application?') },
  pass: { button: tr('Pass on for a decision'), past: tr('Checked'), icon: <CheckIcon weight="bold" />, ask: tr('Pass this on for a decision?'), label: tr('Note for the manager') },
  return: { button: tr('Send back'), past: tr('Sent back'), icon: <ArrowUUpLeftIcon />, ask: tr('Send it back to the applicant?'), label: tr('What needs to change?') },
  approve: { button: tr('Approve'), past: tr('Approved'), icon: <StampIcon />, ask: tr('Approve this application?'), label: tr('Note for the applicant') },
  reject: { button: tr('Turn down'), past: tr('Turned down'), icon: <XIcon weight="bold" />, ask: tr('Turn down this application?'), label: tr('Why?') },
  recheck: { button: tr('Ask for another check'), past: tr('Sent for another check'), icon: <PencilSimpleIcon />, ask: tr('Ask the officer to check again?'), label: tr('What should they look at?') },
}

/** The seats this person's role allows, and the one they sit in. */
export function useSeat() {
  const { can } = useAccess()
  const chosen = seat.use()
  const free = (Object.keys(seats) as Seat[]).filter((s) => s === 'applicant' || can('applications', s === 'officer' ? 'change' : 'approve'))
  return { free, now: free.includes(chosen) ? chosen : 'applicant' }
}

/** Only for the demo, so one person can walk through all three parts. */
export function SeatPicker() {
  const { free, now } = useSeat()
  if (free.length < 2) return null
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <span aria-hidden className="text-ink-2">{tr('Try it as')}</span>
      <Segments<Seat> label={tr('Try it as')} value={now} onChange={(s) => seat.set(() => s)} options={free.map((s) => ({ value: s, label: seats[s].job }))} />
    </div>
  )
}

/** "3 days left", "Due today" or "2 days late", in calendar days. */
export function dueWords(a: Application) {
  const due = dueOn(a)
  if (!due || isOver(a.state) || a.state === 'Sent back' || a.state === 'Draft') return
  const left = daysBetween(today, due)
  if (left < 0) return { late: true, words: left === -1 ? tr('1 day late') : tr('{n} days late', { n: -left }) }
  return { late: false, words: left === 0 ? tr('Due today') : left === 1 ? tr('1 day left') : tr('{n} days left', { n: left }) }
}
