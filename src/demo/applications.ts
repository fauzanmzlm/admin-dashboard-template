import { mayTake, type Past, type Seat, type State, type Step, take } from '@/lib/approvals'
import { record } from '@/lib/audit'
import { addDays, isWeekend } from '@/lib/dates'
import { here, tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { today } from './data'

export type KindId = 'sign' | 'space' | 'grant'
export type Kind = { id: KindId; name: string; about: string; /** Working days to answer. */ days: number; fee: number; files: { id: string; name: string; hint: string; need?: boolean }[]; checks: { id: string; name: string }[] }
export const kinds: Kind[] = [
  {
    id: 'sign', name: tr('Signboard permit'), about: tr('A sign, a banner or a light outside a shop'), days: 5, fee: 40,
    files: [{ id: 'drawing', name: tr('Drawing of the sign'), hint: tr('With its height and width'), need: true }, { id: 'photo', name: tr('Photo of the building'), hint: tr('From across the street'), need: true }, { id: 'owner', name: tr('Letter from the owner'), hint: tr('Only if you rent') }],
    checks: [{ id: 'size', name: tr('The sign is no larger than 3 m²') }, { id: 'road', name: tr('It doesn’t hide a road sign') }, { id: 'files', name: tr('Every file can be read') }],
  },
  {
    id: 'space', name: tr('Use of a public space'), about: tr('A stall, an event or filming in a street or park'), days: 10, fee: 120,
    files: [{ id: 'map', name: tr('Map of the place'), hint: tr('Mark where everything goes'), need: true }, { id: 'safety', name: tr('Safety plan'), hint: tr('For more than 100 people'), need: true }, { id: 'insurance', name: tr('Insurance'), hint: tr('Covering the whole event') }],
    checks: [{ id: 'free', name: tr('Nobody else has the place that day') }, { id: 'way', name: tr('Ambulances can get through') }, { id: 'files', name: tr('Every file can be read') }],
  },
  {
    id: 'grant', name: tr('Small business grant'), about: tr('Money for tools, training or repairs'), days: 15, fee: 0,
    files: [{ id: 'quote', name: tr('Quote from the seller'), hint: tr('Not older than three months'), need: true }, { id: 'company', name: tr('Company registration'), hint: tr('The newest one'), need: true }, { id: 'bank', name: tr('Bank statement'), hint: tr('For the last month') }],
    checks: [{ id: 'trading', name: tr('The company has traded for a year') }, { id: 'once', name: tr('No other grant this year') }, { id: 'files', name: tr('Every file can be read') }],
  },
]
export const kindOf = (id: KindId) => kinds.find((k) => k.id === id) as Kind

export type AppliedFile = { id: string; name: string; size: number }
export type Application = {
  id: string
  kind: KindId
  title: string
  applicant: string
  company: string
  email: string
  place: string
  from?: string
  /** Asked for, in a grant. */
  amount?: number
  why: string
  files: AppliedFile[]
  /** What the officer has ticked. */
  ticked: string[]
  state: State
  past: Past[]
}

/** The three people of the demo. In your app it is whoever is signed in, and src/access.ts says what they can do. */
export const seats: Record<Seat, { name: string; job: string }> = {
  applicant: { name: tr('Inês Matos'), job: tr('Applicant') },
  officer: { name: tr('Teresa Quintela'), job: tr('Officer') },
  manager: { name: tr('Marta Sá'), job: tr('Manager') },
}
export const seat = createStore<Seat>('applicant')

const [me, officer, manager] = [seats.applicant.name, seats.officer.name, seats.manager.name]
const number = (n: number) => `${here.country === 'MY' ? 'MBI' : 'CMP'}-2026-${String(n).padStart(4, '0')}`
const p = (step: Step, who: string, day: string, time: string, note?: string): Past => ({ step, who, day, time, note })
const files = (kind: KindId, all?: boolean): AppliedFile[] => kindOf(kind).files.filter((f) => all || f.need).map((f, i) => ({ id: f.id, name: `${f.id}.pdf`, size: 420_000 + i * 310_000 }))

type Row = Pick<Application, 'kind' | 'title' | 'state' | 'past' | 'place'> & Partial<Application> & { n: number; applicant: string; company: string }
const make = ({ n, ...row }: Row): Application => ({
  id: number(n), email: 'office@example.com', why: tr('It helps people find us, and we have asked the neighbours.'), files: files(row.kind, n % 2 === 0),
  ticked: ['Waiting for a decision', 'Approved', 'Turned down'].includes(row.state) ? kindOf(row.kind).checks.map((c) => c.id) : [], ...row,
})
const rows: Row[] = [
  { n: 412, kind: 'space', title: tr('Tile market in the old station'), state: 'Being checked', applicant: tr('Ade Oduya'), company: tr('Studio Oduya'), place: tr('Old station, platform 1'), from: '2027-02-13', past: [p('send', tr('Ade Oduya'), '2026-12-23', '16:20')] },
  { n: 411, kind: 'grant', title: tr('A second kiln'), state: 'Waiting for a decision', applicant: tr('Clara Nogueira'), company: tr('Clara Nogueira'), place: tr('Workshop, Rua do Forno 22'), amount: 8500, why: tr('Our only kiln is full until March. A second one lets us take on two apprentices.'), past: [p('send', tr('Clara Nogueira'), '2026-12-10', '09:14'), p('pass', officer, '2026-12-22', '11:40', tr('Everything is there. They have traded since 2019.'))] },
  { n: 410, kind: 'sign', title: tr('Painted sign over the door'), state: 'Sent back', applicant: me, company: 'Metadata', place: tr('Rua do Forno 18, 4000 Porto'), past: [p('send', me, '2026-12-18', '10:02'), p('return', officer, '2026-12-21', '15:31', tr('The drawing has no height. Please add it, and send it again.'))] },
  { n: 409, kind: 'sign', title: tr('Lit sign for the bakery'), state: 'Being checked', applicant: tr('Mikkel Holm'), company: tr('Nordhavn Bakery'), place: tr('Market square 4'), past: [p('send', tr('Mikkel Holm'), '2026-12-14', '08:45')] },
  { n: 408, kind: 'space', title: tr('Open day on the pavement'), state: 'Waiting for a decision', applicant: me, company: 'Metadata', place: tr('Rua do Forno, in front of 18'), from: '2027-01-23', past: [p('send', me, '2026-12-11', '14:10'), p('pass', officer, '2026-12-17', '09:25')] },
  { n: 407, kind: 'sign', title: tr('Banner for the winter sale'), state: 'Turned down', applicant: tr('Rita Brandão'), company: tr('Hotel Brisa'), place: tr('Avenida do Mar 7'), past: [p('send', tr('Rita Brandão'), '2026-12-07', '12:00'), p('pass', officer, '2026-12-09', '10:30', tr('It covers part of a listed front. Please decide.')), p('reject', manager, '2026-12-10', '17:05', tr('Banners can’t cover the front of a listed building. A flag beside the door would be fine.'))] },
  { n: 406, kind: 'grant', title: tr('Training for four tilers'), state: 'Approved', applicant: tr('Duarte Ferreira'), company: tr('Ferreira & Filhos'), place: tr('On site'), amount: 3200, past: [p('send', tr('Duarte Ferreira'), '2026-11-30', '11:11'), p('pass', officer, '2026-12-04', '13:20'), p('approve', manager, '2026-12-08', '09:00')] },
  { n: 405, kind: 'space', title: tr('Filming a short film'), state: 'Approved', applicant: tr('Camille Moreau'), company: tr('Atelier Moreau'), place: tr('Fountain garden'), from: '2027-01-09', past: [p('send', tr('Camille Moreau'), '2026-11-27', '10:40'), p('pass', officer, '2026-12-02', '16:15'), p('approve', manager, '2026-12-03', '11:50')] },
  { n: 404, kind: 'sign', title: tr('House number in blue tiles'), state: 'Approved', applicant: me, company: 'Metadata', place: tr('Rua do Forno 18, 4000 Porto'), past: [p('send', me, '2026-11-25', '09:30'), p('pass', officer, '2026-11-26', '14:00'), p('approve', manager, '2026-11-30', '10:20', tr('A lovely piece of work.'))] },
  { n: 403, kind: 'grant', title: tr('New delivery van'), state: 'Withdrawn', applicant: tr('Hannah Marlow'), company: tr('Marlow & Finch Interiors'), place: tr('Company car park'), amount: 15000, past: [p('send', tr('Hannah Marlow'), '2026-11-20', '15:45'), p('withdraw', tr('Hannah Marlow'), '2026-11-24', '09:05')] },
]
export const applications = createStore<Application[]>(rows.map(make))
let last = 412

export const blank = (kind: KindId): Application => ({ id: number(last + 1), kind, title: '', applicant: me, company: 'Metadata', email: 'ines@metadata.example', place: '', why: '', files: [], ticked: [], state: 'Draft', past: [] })

const time = '14:24'
/** Adds a new application, or writes over the one with the same number. */
export function keep(a: Application) {
  const old = applications.get().some((x) => x.id === a.id)
  if (!old) last += 1
  applications.set((all) => (old ? all.map((x) => (x.id === a.id ? a : x)) : [a, ...all]))
}
export function tickCheck(id: string, ticked: string[]) {
  applications.set((all) => all.map((x) => (x.id === id ? { ...x, ticked } : x)))
}

/** Takes a step, and writes it in the audit log. */
export function step(id: string, what: Step, as: Seat, note?: string) {
  const a = applications.get().find((x) => x.id === id)
  if (!a || !mayTake(what, a, as, seats[as].name)) return
  const next = take(a, what, as, { who: seats[as].name, day: today, time, note: note?.trim() || undefined })
  applications.set((all) => all.map((x) => (x.id === id ? { ...next, ticked: what === 'send' || what === 'recheck' ? [] : x.ticked } : x)))
  record({ day: today, time, who: seats[as].name, did: ['approve', 'reject'].includes(what) ? 'Decided' : 'Changed', thing: `${a.id}, ${a.title}`, to: `/applications/${a.id}`, part: tr('Applications'), changes: [{ name: tr('Status'), before: tr(a.state), after: tr(next.state) }], note: note?.trim() || undefined })
}

/** The last day to answer, counted in working days from the day it was sent. */
export function dueOn(a: Application) {
  const sent = a.past.findLast((x) => x.step === 'send')?.day
  if (!sent) return
  let [day, left] = [sent, kindOf(a.kind).days]
  while (left > 0) {
    day = addDays(day, 1)
    if (!isWeekend(day)) left -= 1
  }
  return day
}
export const sentOn = (a: Application) => a.past.find((x) => x.step === 'send')?.day
