import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'

export type Folder = 'inbox' | 'sent' | 'drafts' | 'archive' | 'bin'
export type Letter = { who: string; email: string; to: string; when: string; body: string }
export type Mail = { id: string; folder: Folder; subject: string; unread?: boolean; star?: boolean; customer?: string; files?: { name: string; size: string }[]; /** Oldest first. */ letters: Letter[] }
export const me = { who: 'Aisyah Rahman', email: 'aisyah@metadata.example' }
const from = (who: string, email: string, when: string, body: string): Letter => ({ who, email, when, body, to: me.email })
const mine = (to: string, when: string, body: string): Letter => ({ ...me, to, when, body })

export const mails = createStore<Mail[]>([
  {
    id: 'terrace', folder: 'inbox', subject: tr('Terrace at Casa Sokha'), unread: true, star: true, customer: 'casa-sokha', files: [{ name: 'Terrace plan.pdf', size: '1.4 MB' }],
    letters: [
      mine('elena@casa-sokha.example', tr('15 December'), tr('Dear Elena,\n\nHere is our price for the terrace and the bar: 6,500 Telaga rings, RM41,600 with delivery to Siem Reap.\n\nWe can fire them in February and deliver in the first week of March.\n\nAisyah')),
      from('Elena Sok', 'elena@casa-sokha.example', '14:05', tr('Dear Aisyah,\n\nThank you, the price works for us. Two questions before I ask my partner to sign.\n\nThe terrace stands in heavy rain for months at a time. Is Telaga safe for that? And can we take the bar first, in February, so we can open it for Hari Raya?\n\nI added the plan with the bar marked in blue.\n\nWarm wishes,\nElena')),
    ],
  },
  {
    id: 'gas', folder: 'inbox', subject: tr('Your gas price from 1 February'), unread: true,
    letters: [from('Gas Kinta', 'contracts@gas-kinta.example', '11:32', tr('Dear customer,\n\nYour fixed price ends on 31 January. From 1 February you pay the market price, which is 9% higher today.\n\nYou can fix a new price for one or two years until 20 January. After that, the market price starts by itself.\n\nGas Kinta'))],
  },
  {
    id: 'visit', folder: 'inbox', subject: tr('Can 24 children come and see the kilns?'), star: true,
    letters: [from('Cikgu Azman', 'azman@sk-tasik.example', '09:14', tr('Hello,\n\nI teach art to children of nine and ten in Tambun. We are learning about tiles, and I would love to show them how they are really made.\n\nWould 7 January at 15:00 work? We are 24 children and three adults, and we come by bus.\n\nThank you,\nAzman'))],
  },
  {
    id: 'stairwells', folder: 'inbox', subject: tr('Samples arrived, one is chipped'), customer: 'baan-nok-architects', files: [{ name: 'Chipped corner.jpg', size: '820 kB' }],
    letters: [from('Niran Suk', 'niran@baan-nok-architects.example', tr('Yesterday'), tr('Hi Aisyah,\n\nThe Kinta samples are here and the clients love them. One lost a corner on the way. No need to replace it, but I thought you should know how it was packed.\n\nWe decide on the stairwells in the second week of January.\n\nNiran'))],
  },
  {
    id: 'operator', folder: 'inbox', subject: tr('Kiln operator, my application'), files: [{ name: 'Nur Izzati.pdf', size: '240 kB' }],
    letters: [from('Nur Izzati', 'nur.izzati@post.example', tr('Tuesday'), tr('Dear Aisyah Rahman,\n\nI fired brick kilns in Shah Alam for six years and would like to work with smaller, finer things.\n\nI can come for a talk on 11 January, or any day that week.\n\nBest regards,\nNur Izzati'))],
  },
  {
    id: 'pallets', folder: 'sent', subject: tr('120 pallets for January'),
    letters: [mine('orders@palet-utara.example', tr('Monday'), tr('Hello,\n\nPlease send us 120 pallets, the same size as last time. Any day after 6 January is fine.\n\nAisyah'))],
  },
  {
    id: 'prices', folder: 'drafts', subject: tr('New prices from 1 February'),
    letters: [mine('', tr('Yesterday'), tr('Dear customers,\n\nFrom 1 February, Kenanga star goes from RM7.20 to'))],
  },
  {
    id: 'fair', folder: 'archive', subject: tr('Your stand at the Kuala Lumpur fair'),
    letters: [from('Pameran Rumah', 'stands@pameran-rumah.example', tr('2 December'), tr('Hello Aisyah,\n\nStand 14 is yours from 12 to 15 March. You can build from the 11th at noon.\n\nPameran Rumah'))],
  },
])
