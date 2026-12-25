import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'

export type Folder = 'inbox' | 'sent' | 'drafts' | 'archive' | 'bin'
export type Letter = { who: string; email: string; to: string; when: string; body: string }
export type Mail = { id: string; folder: Folder; subject: string; unread?: boolean; star?: boolean; customer?: string; files?: { name: string; size: string }[]; /** Oldest first. */ letters: Letter[] }
export const me = { who: tr('Inês Matos'), email: tr('ines@metadata.example') }
const from = (who: string, email: string, when: string, body: string): Letter => ({ who, email, when, body, to: me.email })
const mine = (to: string, when: string, body: string): Letter => ({ ...me, to, when, body })

export const mails = createStore<Mail[]>([
  {
    id: 'terrace', folder: 'inbox', subject: tr('Terrace at Casa Tramonto'), unread: true, star: true, customer: tr('casa-tramonto'), files: [{ name: 'Terrace plan.pdf', size: '1.4 MB' }],
    letters: [
      mine(tr('elena@casa-tramonto.example'), '15 December', tr('Dear Elena,\n\nHere is our price for the terrace and the bar: 6,500 Rossio rings, €41,600 with delivery to Bari.\n\nWe can fire them in February and deliver in the first week of March.\n\nInês')),
      from(tr('Elena Greco'), tr('elena@casa-tramonto.example'), '14:05', tr('Dear Inês,\n\nThank you, the price works for us. Two questions before I ask my partner to sign.\n\nThe terrace gets a little frost, two or three nights a year. Is Rossio safe for that? And can we take the bar first, in February, so we can open it for Easter?\n\nI added the plan with the bar marked in blue.\n\nWarm wishes,\nElena')),
    ],
  },
  {
    id: 'gas', folder: 'inbox', subject: 'Your gas price from 1 February', unread: true,
    letters: [from('Lusogás', 'contracts@lusogas.example', '11:32', 'Dear customer,\n\nYour fixed price ends on 31 January. From 1 February you pay the market price, which is 9% higher today.\n\nYou can fix a new price for one or two years until 20 January. After that, the market price starts by itself.\n\nLusogás')],
  },
  {
    id: 'visit', folder: 'inbox', subject: 'Can 24 children come and see the kilns?', star: true,
    letters: [from('Paulo Reis', 'paulo@escola-do-mar.example', '09:14', 'Hello,\n\nI teach art to children of nine and ten in Matosinhos. We are learning about tiles, and I would love to show them how they are really made.\n\nWould 7 January at 15:00 work? We are 24 children and three adults, and we come by tram.\n\nThank you,\nPaulo')],
  },
  {
    id: 'stairwells', folder: 'inbox', subject: 'Samples arrived, one is chipped', customer: 'baan-nok-architects', files: [{ name: 'Chipped corner.jpg', size: '820 kB' }],
    letters: [from('Niran Suk', 'niran@baan-nok-architects.example', 'Yesterday', tr('Hi Inês,\n\nThe Alfama samples are here and the clients love them. One lost a corner on the way. No need to replace it, but I thought you should know how it was packed.\n\nWe decide on the stairwells in the second week of January.\n\nNiran'))],
  },
  {
    id: 'operator', folder: 'inbox', subject: 'Kiln operator, my application', files: [{ name: 'Leonor Pinto.pdf', size: '240 kB' }],
    letters: [from('Leonor Pinto', 'leonor.pinto@post.example', 'Tuesday', tr('Dear Inês Matos,\n\nI fired brick kilns in Coimbra for six years and would like to work with smaller, finer things.\n\nI can come for a talk on 11 January, or any day that week.\n\nBest regards,\nLeonor Pinto'))],
  },
  {
    id: 'pallets', folder: 'sent', subject: '120 pallets for January',
    letters: [mine('orders@paletes-norte.example', 'Monday', tr('Hello,\n\nPlease send us 120 pallets, the same size as last time. Any day after 6 January is fine.\n\nInês'))],
  },
  {
    id: 'prices', folder: 'drafts', subject: 'New prices from 1 February',
    letters: [mine('', 'Yesterday', 'Dear customers,\n\nFrom 1 February, Belem star goes from €7.20 to')],
  },
  {
    id: 'fair', folder: 'archive', subject: tr('Your stand at the Lisbon fair'),
    letters: [from('Feira Casa', 'stands@feira-casa.example', '2 December', tr('Hello Inês,\n\nStand 14 is yours from 12 to 15 March. You can build from the 11th at noon.\n\nFeira Casa'))],
  },
])
