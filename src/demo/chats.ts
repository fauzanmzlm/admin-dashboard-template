import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import type { TileId } from './tiles'

export type Message = { id: string; who: string; day: string; time: string; text?: string; tile?: TileId; order?: string }
export type Chat = { id: string; name: string; about: string; online?: boolean; unread: number; /** The customer's page, when there is one. */ customer?: string; messages: Message[]; /** What the demo writes back. */ answers: string[] }
export const me = tr('Inês Matos')

export const chats = createStore<Chat[]>([
  {
    id: 'joost', name: tr('Joost van Rijn'), about: 'Kiln technician', online: true, unread: 2,
    messages: [
      { id: '1', who: tr('Joost van Rijn'), day: 'Yesterday', time: '16:42', text: 'Kiln 2 is taking ten minutes longer to reach 1,000 °C. I think it is the third element.' },
      { id: '2', who: me, day: 'Yesterday', time: '16:50', text: 'Can it wait until the service on 4 January?' },
      { id: '3', who: tr('Joost van Rijn'), day: 'Yesterday', time: '16:51', text: 'If we keep it under 1,100, yes. So no Tejo in there after today.' },
      { id: '4', who: me, day: 'Today', time: '12:04', text: 'I moved the next Tejo load to kiln 4.' },
      { id: '5', who: tr('Joost van Rijn'), day: 'Today', time: '14:18', text: 'Good. Kiln 3 opens at 17:00, this is what is inside:' },
      { id: '6', who: tr('Joost van Rijn'), day: 'Today', time: '14:18', tile: 'forno' },
    ],
    answers: ['Will do. I am here until six.', 'Yes, that works for me.'],
  },
  {
    id: 'rita', name: tr('Rita Brandão'), about: tr('Hotel Brisa'), unread: 1, customer: tr('hotel-brisa'),
    messages: [
      { id: '1', who: tr('Rita Brandão'), day: 'Tuesday', time: '10:12', text: 'Good morning! Are the stairs still on for the 29th?' },
      { id: '2', who: me, day: 'Tuesday', time: '10:30', text: 'Yes. The last 725 rings are in the kiln now, and the van leaves at 08:00.' },
      { id: '3', who: me, day: 'Tuesday', time: '10:30', order: '48209' },
      { id: '4', who: tr('Rita Brandão'), day: 'Today', time: '13:55', text: 'Perfect. Could the driver use the back gate? The front is full of guests that week.' },
    ],
    answers: ['Wonderful, thank you. I will tell the porter.', 'Great. See you on the 29th.'],
  },
  {
    id: 'teresa', name: tr('Teresa Quintela'), about: 'Glaze designer', online: true, unread: 0,
    messages: [
      { id: '1', who: tr('Teresa Quintela'), day: 'Yesterday', time: '09:28', text: 'Which green would you put next to this?' },
      { id: '2', who: tr('Teresa Quintela'), day: 'Yesterday', time: '09:28', tile: 'tejo' },
      { id: '3', who: me, day: 'Yesterday', time: '09:41', text: 'The darker one. The pale green disappears beside it.' },
      { id: '4', who: tr('Teresa Quintela'), day: 'Yesterday', time: '09:43', text: 'Then I will fire six of each in January and we look at them in daylight.' },
    ],
    answers: ['Let me mix one and show you.', 'I like that. I will try it in January.'],
  },
  {
    id: 'rui', name: tr('Rui Teles'), about: 'Packing and delivery', unread: 0,
    messages: [
      { id: '1', who: tr('Rui Teles'), day: 'Monday', time: '17:06', text: 'We are down to 40 pallets. Shall I order more before the break?' },
      { id: '2', who: me, day: 'Monday', time: '17:20', text: 'Please do. 120 should last until March.' },
      { id: '3', who: tr('Rui Teles'), day: 'Monday', time: '17:21', text: 'Done, they come on 7 January.' },
    ],
    answers: ['On it.', 'I will check and tell you tomorrow.'],
  },
  {
    id: 'ade', name: tr('Ade Oduya'), about: tr('Studio Oduya'), unread: 0, customer: tr('studio-oduya'),
    messages: [
      { id: '1', who: tr('Ade Oduya'), day: '18 December', time: '11:15', text: 'The courtyard is 21 square metres. Is 1,150 enough with cuts?' },
      { id: '2', who: me, day: '18 December', time: '11:32', text: 'It is about 7% spare. I would take 1,200 for a pattern that turns.' },
    ],
    answers: ['Makes sense. I will come by on the 28th.', 'Thanks, that helps.'],
  },
])
