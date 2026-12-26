import { tr } from '@/lib/i18n'
import type { Reviewed, Reviewer } from '@/lib/review/types'
import { createStore } from '@/lib/store'

export type DocStatus = 'Draft' | 'In review' | 'Approved'
export type Doc = Reviewed & { id: string; title: string; about: string; status: DocStatus; owner: string; edited: string }

const aisyah = 'Aisyah Rahman'
const suresh = 'Suresh Kumar'
const rohana = 'Rohana Hassan'
/** One of each role, so you can see what each of them gets. */
export const reviewers: Reviewer[] = [
  { name: aisyah, can: 'edit', note: 'Can change everything' },
  { name: suresh, can: 'suggest', note: 'Can suggest changes' },
  { name: rohana, can: 'comment', note: 'Can comment' },
]
export const demoNow = () => new Date('2026-12-24T14:24:00')

const id = (who: string, at: string, n: number) => `${who}|${new Date(at).toISOString()}|demo${n}`
const days = id(aisyah, '2026-12-23T10:12', 1)
const colour = id(suresh, '2026-12-23T16:40', 2)
const never = id(suresh, '2026-12-23T16:44', 3)
const report = id(aisyah, '2026-12-24T09:05', 4)
const spare = id(suresh, '2026-12-24T09:31', 5)
const list = id(suresh, '2026-12-24T09:36', 6)
const gate = id(rohana, '2026-12-24T11:20', 7)
const paid = id(aisyah, '2026-12-24T11:48', 8)
const kiln = id(suresh, '2026-12-22T15:10', 9)
const gloves = id(suresh, '2026-12-22T15:14', 10)

const attr = (kind: string, change: string) => `data-changes='${JSON.stringify([{ id: change, kind }])}'`
const added = (change: string, text: string) => `<ins data-id="${change}">${text}</ins>`
const removed = (change: string, text: string) => `<del data-id="${change}">${text}</del>`
const said = (thread: string, text: string) => `<u-comment data-id="${thread}">${text}</u-comment>`
const row = (cells: string[], tag = 'td', more = '') => `<tr ${more}>${cells.map((c) => `<${tag}><p>${c}</p></${tag}>`).join('')}</tr>`

const terms = `<p>These terms cover the tiles for the stairs and the terrace. They start when both sides have signed.</p>
<h2>Delivery</h2>
<p>We deliver within ${removed(days, 'fourteen')}${added(days, 'ten')} working days of each order. ${said(gate, 'The driver unloads at the front door')}, and the hotel checks the boxes on the same day.</p>
<p>${removed(never, 'Under no circumstances will we be late. ')}If a firing fails, we call the hotel that day and give a new date.</p>
<h2>Colour and breakage</h2>
<p>Every tile is glazed by hand.${added(colour, ' Tiles from two firings can differ a little in colour, so mix the boxes before laying them.')} Tell us about broken tiles <u-restyled data-id="${report}" data-was="[]"><strong>within 48 hours</strong></u-restyled> and we replace them.</p>
<ul><li><p>Send a photo of the box and the tiles.</p></li><li><p>Keep the broken pieces until we answer.</p></li><li ${attr('added', list)}><p>${added(list, 'Write the firing number from the side of the box.')}</p></li></ul>
<h2>Prices</h2>
<table><tbody>${row(['Tile', 'Pieces', 'Each'], 'th')}${row(['Telaga ring, stairs', '2,900', 'RM6.40'])}${row(['Sireh leaf, terrace', '2,100', 'RM6.70'])}${row([added(spare, 'Spare tiles'), added(spare, '70'), added(spare, 'Free')], 'td', attr('added', spare))}</tbody></table>
<p>${said(paid, 'Half is paid with the order')}, and the rest within 30 days of the last delivery.</p>
<blockquote><p>Prices stay the same until the end of 2027.</p></blockquote>`

const before = terms.replace(/<ins[^>]*>.*?<\/ins>/g, '').replace(/<li data-changes.*?<\/li>/, '').replace(/<tr data-changes.*?<\/tr>/, '').replace(/<\/?(del|u-comment|u-restyled)[^>]*>/g, '').replace('<strong>within 48 hours</strong>', 'within 48 hours')

export const documents = createStore<Doc[]>([
  {
    id: 'hotel-bayu', title: tr('Supply terms for Hotel Bayu'), about: tr('Contract'), status: 'In review', owner: aisyah, edited: '2026-12-24T11:48', content: terms,
    threads: [
      {
        id: gate, who: rohana, at: '2026-12-24T11:20', quote: 'The driver unloads at the front door', text: 'Can we make this the back gate? The front is full of guests.',
        replies: [{ id: 'r1', who: aisyah, at: '2026-12-24T11:31', text: tr('@Suresh Kumar does the van fit through there?') }],
      },
      { id: paid, who: aisyah, at: '2026-12-24T11:48', quote: 'Half is paid with the order', text: tr('@Rohana Hassan is this still fine with your office?'), replies: [] },
      { id: days, who: aisyah, at: '2026-12-23T10:12', text: '', replies: [{ id: 'r2', who: suresh, at: '2026-12-23T16:38', text: 'Ten works if kiln 2 is repaired by then.' }] },
    ],
    versions: [{ id: 'v1', name: 'Sent to the hotel', who: aisyah, at: '2026-12-21T17:02', content: before }],
  },
  {
    id: 'kiln-rules', title: tr('Kiln rules for 2027'), about: tr('Workshop'), status: 'In review', owner: suresh, edited: '2026-12-22T15:14', threads: [], versions: [],
    content: `<p>For everyone who loads, fires or opens a kiln.</p><h2>Before firing</h2><ol><li><p>Check that the shelves are dry.</p></li><li><p>Close the door and ${removed(kiln, 'try the handle')}${added(kiln, 'wait for the green light')}.</p></li></ol><h2>Opening</h2><p>Open a kiln below 60 °C only.${added(gloves, ' Wear the long gloves, even when it feels cool.')}</p>`,
  },
  {
    id: 'tile-care', title: tr('How to look after glazed tiles'), about: tr('Customer guide'), status: 'Draft', owner: aisyah, edited: '2026-12-22T09:40', threads: [], versions: [],
    content: '<p>Warm water and a soft cloth are enough for most days.</p><h2>Stains</h2><p>Leave a paste of baking soda and water on the stain for ten minutes, then rinse it.</p><ul><li><p>Never use vinegar on the grout.</p></li><li><p>Never use steel wool. It scratches the glaze.</p></li></ul>',
  },
  {
    id: 'ipoh-showroom', title: tr('Showroom agreement, Ipoh'), about: tr('Contract'), status: 'Approved', owner: aisyah, edited: '2026-12-11T12:15', threads: [], versions: [],
    content: '<p>The showroom shows at least four of our patterns all year.</p><h2>Samples</h2><p>We send new samples in March and September. Old ones may be sold at half price.</p><p>Either side can end this agreement with three months of notice.</p>',
  },
])
