import { tr } from '@/lib/i18n'
import { me } from '@/brand'
import { mark, type Question, type Replies, score, shuffle } from '@/lib/exam'
import { createStore } from '@/lib/store'
import { today } from './data'
import { team } from './widgets'

export type Exam = {
  id: string
  title: string
  about: string
  state: 'Draft' | 'Open' | 'Closed'
  /** 0 means no limit. */
  minutes: number
  /** The percentage needed. */
  pass: number
  tries: number
  shuffle: boolean
  /** Shows the right answers with the result. */
  reveal: boolean
  /** The last day to take it. */
  until?: string
  questions: Question[]
}
export type Try = {
  id: string
  exam: string
  person: string
  day: string
  /** How long it took. */
  minutes: number
  replies: Replies
  /** Points a person gave, by question. They replace the automatic ones. */
  given: Record<string, number>
  notes: Record<string, string>
}

const choices = (prefix: string, ...texts: string[]) => texts.map((text, i) => ({ id: `${prefix}${i + 1}`, text }))

const safety: Question[] = [
  { id: 's1', kind: 'one', text: 'The kiln display says 180 °C. Can you open the door?', points: 1, choices: choices('s1-', 'Yes, with gloves on', 'Yes, but only a little', 'No, wait until it is under 60 °C', 'No, call a technician'), right: 's1-3', why: 'Cold air on hot tiles cracks them, and the shelves can still burn you. We open every kiln under 60 °C.' },
  { id: 's2', kind: 'many', text: 'What do you wear to unload a kiln that has just cooled?', points: 2, choices: choices('s2-', 'Heat gloves', 'Safety glasses', 'Open shoes', 'A loose scarf', 'Long sleeves'), right: ['s2-1', 's2-2', 's2-5'], why: 'Glaze can chip and fly off as it cools, so cover your eyes as well as your hands and arms.' },
  { id: 's3', kind: 'truth', text: 'You may leave the workshop while a kiln is heating up, as long as someone else is there.', points: 1, right: true, why: 'Someone who knows the kilns has to be in the building. It does not have to be you.' },
  { id: 's4', kind: 'number', text: 'How far from the kiln must boxes and paper be?', points: 1, right: 100, off: 0, unit: 'cm', why: 'One metre on every side, marked by the yellow line on the floor.' },
  { id: 's5', kind: 'order', text: 'A kiln alarm goes off. Put these in the right order.', points: 2, choices: choices('s5-', 'Press the red stop button', 'Tell everyone to step back', 'Switch on the extractor', 'Call the kiln technician', 'Write it in the log'), why: 'Stop the heat first. Everything else is safer once the kiln is off.' },
  { id: 's6', kind: 'match', text: 'What does each light on the kiln mean?', points: 3, pairs: [{ id: 's6-1', left: 'Steady green', right: 'Safe to open' }, { id: 's6-2', left: 'Blinking orange', right: 'Cooling down' }, { id: 's6-3', left: 'Steady red', right: 'Firing' }] },
  { id: 's7', kind: 'short', text: 'Which machine must be on before you sweep up dry glaze?', points: 1, right: ['Extractor', 'The extractor', 'Extractor fan'], why: 'Glaze dust harms your lungs. Better still, wipe it up wet.' },
  { id: 's8', kind: 'long', text: 'A visitor steps over the yellow line to take a photo. What do you do, and what do you say?', points: 4, model: 'Asks the visitor to step back at once, calmly. Explains that the kiln is hot. Offers a safe place for the photo. Tells the workshop lead if it happens again.' },
]
const glazes: Question[] = [
  { id: 'g1', kind: 'one', text: 'Which tile is this?', picture: 'kenanga', points: 1, choices: choices('g1-', 'Kinta arc', 'Kenanga star', 'Telaga ring', 'Senja split'), right: 'g1-2', why: 'Kenanga star has four points, in ochre on cobalt.' },
  { id: 'g2', kind: 'match', text: 'Which glaze colours which tile?', points: 3, pairs: [{ id: 'g2-1', left: 'Kinta arc', right: 'Cobalt' }, { id: 'g2-2', left: 'Sireh leaf', right: 'Celadon' }, { id: 'g2-3', left: 'Senja split', right: 'Iron' }] },
  { id: 'g3', kind: 'number', text: 'At what heat do we fire Sireh leaf?', points: 2, right: 1180, off: 10, unit: '°C', why: 'Celadon only turns green near 1,180 °C. A little cooler and it stays grey.' },
  { id: 'g4', kind: 'truth', text: 'Plain tin and Sireh leaf can share a firing.', points: 1, right: false, why: 'Plain tin fires at 960 °C. At 1,180 °C it would run off the tile.' },
  { id: 'g5', kind: 'many', text: 'Which of these tiles fire under 1,000 °C?', points: 2, choices: choices('g5-', 'Kinta arc', 'Kenanga star', 'Plain tin', 'Telaga ring'), right: ['g5-1', 'g5-3'] },
  { id: 'g6', kind: 'short', text: 'What do we call a glaze that has fine cracks all over?', points: 1, right: ['Crazed', 'Crazing', 'Crackle', 'Crackled'] },
]
const showroom: Question[] = [
  { id: 'r1', kind: 'number', text: 'A floor is 10 m². One box covers half a square metre. How many boxes, with one in ten to spare?', points: 2, right: 22, off: 0, unit: 'boxes', why: 'Twenty boxes cover the floor, and two more are for cuts and breakages.' },
  { id: 'r2', kind: 'one', text: 'A customer wants to send back a box they have opened. What do you say?', points: 1, choices: choices('r2-', 'Of course, within 30 days', 'Only unopened boxes, within 30 days', 'We never take tiles back'), right: 'r2-2' },
  { id: 'r3', kind: 'truth', text: 'Samples are free, up to four tiles.', points: 1, right: true },
  { id: 'r4', kind: 'many', text: 'What do you ask before you suggest a tile?', points: 2, choices: choices('r4-', 'Where it will go', 'The size of the room', 'What they earn', 'When they need it'), right: ['r4-1', 'r4-2', 'r4-4'] },
  { id: 'r5', kind: 'order', text: 'Put a visit in the right order.', points: 2, choices: choices('r5-', 'Say hello', 'Ask about the room', 'Show two or three tiles', 'Offer samples', 'Write down their details') },
]
const aid: Question[] = [
  { id: 'a1', kind: 'one', text: 'Where is the first aid box?', points: 1, choices: choices('a1-', 'Beside the sink in the glaze room', 'In the office', 'In the van'), right: 'a1-1' },
  { id: 'a2', kind: 'number', text: 'What number do you call in an emergency?', points: 1, right: 999, off: 0, unit: '' },
]

export const exams = createStore<Exam[]>([
  { id: 'kiln-safety', title: tr('Kiln safety'), about: tr('For everyone who works near the kilns. You need it before your first firing.'), state: 'Open', minutes: 20, pass: 80, tries: 3, shuffle: true, reveal: true, until: '2027-01-15', questions: safety },
  { id: 'glazes', title: tr('Tiles and glazes'), about: tr('Know the six tiles, their glazes and the heat they need.'), state: 'Open', minutes: 10, pass: 60, tries: 2, shuffle: true, reveal: true, until: '2027-01-31', questions: glazes },
  { id: 'showroom', title: tr('Helping in the showroom'), about: tr('How we welcome people, and what we tell them.'), state: 'Closed', minutes: 0, pass: 70, tries: 1, shuffle: false, reveal: true, until: '2026-12-11', questions: showroom },
  { id: 'first-aid', title: tr('First aid, a short reminder'), about: tr('Once a year, for the whole workshop.'), state: 'Draft', minutes: 10, pass: 80, tries: 3, shuffle: true, reveal: true, questions: aid },
])

/* Demo tries. Each person knows a fixed share, and some questions are harder than others. */
const trainees = ['Priya Selvam', 'Taufik Omar', 'Clara Ting', 'Danial Hakim', 'Hidayah Yusri', 'Marcus Wong', 'Sara Aziz', 'Prakash Raj', 'Lucy Anak Jau', 'Haziq Salleh', 'Carmen Lee', 'Iris Gomez']
const written = [
  'I ask them to step back behind the line right away, because the kiln is hot. Then I show them the window where they can take a good photo.',
  'I tell them it is dangerous and they have to move.',
  tr('Step back please! Then I tell Aisyah.'),
  'I would say: please stay behind the yellow line, the kiln is at 1,000 degrees. I can take the photo for you.',
]
const luck = (seed: string) => (shuffle(Array.from({ length: 100 }, (_, i) => i), seed)[0] ?? 0) / 100
const hard: Record<string, number> = { s2: 0.15, s4: 0.3, s5: 0.4, s6: 0.05, g3: 0.35, g6: 0.45, r1: 0.35, r5: 0.2 }

function guess(q: Question, who: string, skill: number) {
  const knows = luck(`${who}${q.id}`) < skill - (hard[q.id] ?? 0)
  switch (q.kind) {
    case 'one': return knows ? q.right : (q.choices.find((c) => c.id !== q.right)?.id ?? '')
    case 'many': return knows ? q.right : [...q.right.slice(0, -1), ...q.choices.filter((c) => !q.right.includes(c.id)).slice(0, luck(who) > 0.5 ? 1 : 0).map((c) => c.id)]
    case 'truth': return knows ? q.right : !q.right
    case 'number': return String(knows ? q.right : q.id === 's4' ? 50 : Math.round(q.right * 0.9))
    case 'short': return knows ? (q.right[0] ?? '') : 'Not sure'
    case 'order': return (knows ? q.choices : [q.choices[1], q.choices[0], ...q.choices.slice(2)]).flatMap((c) => c?.id ?? [])
    case 'match': return Object.fromEntries(q.pairs.map((p, i) => [p.id, knows ? p.right : (q.pairs[(i + (i ? 1 : 0)) % q.pairs.length]?.right ?? '')]))
    case 'long': return written[Math.floor(luck(`${who}w`) * written.length)] ?? ''
  }
}

const start: Try[] = exams.get().filter((e) => e.state !== 'Draft').flatMap((e) =>
  [...team.map((p) => p.name).filter((n) => n !== me.name), ...trainees].flatMap((person, i) => {
    if (luck(`${e.id}${person}in`) > 0.86) return []
    const skill = 0.72 + luck(`${person}skill`) * 0.5
    const replies: Replies = Object.fromEntries(e.questions.map((q) => [q.id, guess(q, `${e.id}${person}`, skill)]))
    // The newest few still wait for someone to read them.
    const read = i > 3
    const long = e.questions.filter((q) => q.kind === 'long')
    return [{
      id: `${e.id}-${i + 1}`, exam: e.id, person, day: `2026-12-${String(e.state === 'Closed' ? 2 + (i % 9) : 23 - (i % 14)).padStart(2, '0')}`, minutes: 5 + Math.round(luck(`${person}time`) * (e.minutes ? e.minutes - 6 : 12)),
      replies, given: read ? Object.fromEntries(long.map((q) => [q.id, String(replies[q.id]).length > 90 ? 4 : String(replies[q.id]).length > 45 ? 2 : 3])) : {}, notes: {},
    }]
  }),
)
const mine = exams.get().find((e) => e.id === 'showroom')
if (mine) start.push({ id: 'showroom-me', exam: 'showroom', person: me.name, day: '2026-12-03', minutes: 9, replies: Object.fromEntries(mine.questions.map((q) => [q.id, guess(q, 'me', 1.2)])), given: {}, notes: {} })

export const tries = createStore<Try[]>(start)

export const scoreOf = (e: Exam, t: Try) => score(e.questions, t.replies, t.given)
export type Outcome = 'Passed' | 'Not passed' | 'To mark'
export function outcomeOf(e: Exam, t: Try): Outcome {
  const { percent, waiting } = scoreOf(e, t)
  return waiting.length ? 'To mark' : percent >= e.pass ? 'Passed' : 'Not passed'
}
/** The share of the points people got on one question, or nothing before anyone has been marked. */
export function shareRight(q: Question, all: Try[]) {
  const got = all.flatMap((t) => t.given[q.id] ?? mark(q, t.replies[q.id]) ?? [])
  return got.length ? Math.round((got.reduce((a, b) => a + b, 0) / (got.length * q.points)) * 100) : undefined
}
export const isOpen = (e: Exam) => e.state === 'Open' && (!e.until || e.until >= today)
export const minutesOf = (e: Exam) => (e.minutes ? tr('{n} minutes', { n: e.minutes }) : tr('No time limit'))
export const draftName = (id: string) => `exam-${id}`
