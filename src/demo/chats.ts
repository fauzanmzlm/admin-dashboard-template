import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import type { TileId } from './tiles'

export type Message = { id: string; who: string; day: string; time: string; text?: string; tile?: TileId; order?: string }
export type Chat = { id: string; name: string; about: string; online?: boolean; unread: number; /** The customer's page, when there is one. */ customer?: string; messages: Message[]; /** What the demo writes back. */ answers: string[] }
export const me = 'Aisyah Rahman'

export const chats = createStore<Chat[]>([
  {
    id: 'suresh', name: 'Suresh Kumar', about: tr('Kiln technician'), online: true, unread: 2,
    messages: [
      { id: '1', who: 'Suresh Kumar', day: 'Yesterday', time: '16:42', text: tr('Kiln 2 is taking ten minutes longer to reach 1,000 °C. I think it is the third element.') },
      { id: '2', who: me, day: 'Yesterday', time: '16:50', text: tr('Can it wait until the service on 4 January?') },
      { id: '3', who: 'Suresh Kumar', day: 'Yesterday', time: '16:51', text: tr('If we keep it under 1,100, yes. So no Sireh in there after today.') },
      { id: '4', who: me, day: 'Today', time: '12:04', text: tr('I moved the next Sireh load to kiln 4.') },
      { id: '5', who: 'Suresh Kumar', day: 'Today', time: '14:18', text: tr('Good. Kiln 3 opens at 17:00, this is what is inside:') },
      { id: '6', who: 'Suresh Kumar', day: 'Today', time: '14:18', tile: 'senja' },
    ],
    answers: [tr('Will do. I am here until six.'), tr('Yes, that works for me.')],
  },
  {
    id: 'rohana', name: 'Rohana Hassan', about: 'Hotel Bayu', unread: 1, customer: 'hotel-bayu',
    messages: [
      { id: '1', who: 'Rohana Hassan', day: 'Tuesday', time: '10:12', text: tr('Good morning! Are the stairs still on for the 29th?') },
      { id: '2', who: me, day: 'Tuesday', time: '10:30', text: tr('Yes. The last 725 rings are in the kiln now, and the van leaves at 08:00.') },
      { id: '3', who: me, day: 'Tuesday', time: '10:30', order: '48209' },
      { id: '4', who: 'Rohana Hassan', day: 'Today', time: '13:55', text: tr('Perfect. Could the driver use the back gate? The front is full of guests that week.') },
    ],
    answers: [tr('Wonderful, thank you. I will tell the porter.'), tr('Great. See you on the 29th.')],
  },
  {
    id: 'michelle', name: 'Michelle Tan', about: tr('Glaze designer'), online: true, unread: 0,
    messages: [
      { id: '1', who: 'Michelle Tan', day: 'Yesterday', time: '09:28', text: tr('Which green would you put next to this?') },
      { id: '2', who: 'Michelle Tan', day: 'Yesterday', time: '09:28', tile: 'sireh' },
      { id: '3', who: me, day: 'Yesterday', time: '09:41', text: tr('The darker one. The pale green disappears beside it.') },
      { id: '4', who: 'Michelle Tan', day: 'Yesterday', time: '09:43', text: tr('Then I will fire six of each in January and we look at them in daylight.') },
    ],
    answers: [tr('Let me mix one and show you.'), tr('I like that. I will try it in January.')],
  },
  {
    id: 'hafiz', name: 'Hafiz Osman', about: tr('Packing and delivery'), unread: 0,
    messages: [
      { id: '1', who: 'Hafiz Osman', day: 'Monday', time: '17:06', text: tr('We are down to 40 pallets. Shall I order more before the break?') },
      { id: '2', who: me, day: 'Monday', time: '17:20', text: tr('Please do. 120 should last until March.') },
      { id: '3', who: 'Hafiz Osman', day: 'Monday', time: '17:21', text: tr('Done, they come on 7 January.') },
    ],
    answers: [tr('On it.'), tr('I will check and tell you tomorrow.')],
  },
  {
    id: 'adam', name: 'Adam Yusof', about: 'Studio Yusof', unread: 0, customer: 'studio-yusof',
    messages: [
      { id: '1', who: 'Adam Yusof', day: '18 December', time: '11:15', text: tr('The courtyard is 21 square metres. Is 1,150 enough with cuts?') },
      { id: '2', who: me, day: '18 December', time: '11:32', text: tr('It is about 7% spare. I would take 1,200 for a pattern that turns.') },
    ],
    answers: [tr('Makes sense. I will come by on the 28th.'), tr('Thanks, that helps.')],
  },
])
