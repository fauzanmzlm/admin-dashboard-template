import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { type Order, orders } from './data'
import { products } from './products'
import type { TileId } from './tiles'

export type Kind = 'Architect' | 'Hotel' | 'Shop' | 'Home'
export const kinds: Kind[] = ['Architect', 'Hotel', 'Shop', 'Home']
export type Note = { id: string; who: string; when: string; text: string }
export type Customer = { id: string; name: string; kind: Kind; city: string; country: string; contact: string; email: string; since: string; owner: string; notes: Note[]; /** The products they have a sample of. */ samples?: string[] }

/** Turns a name into the last part of an address: "Mori Bathrooms" becomes "mori-bathrooms". */
export const slug = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const rows: [name: string, kind: Kind, city: string, country: string, contact: string, since: string, owner: string][] = [
  ['Wong & Lee Interiors', 'Architect', 'Tampines', tr('Singapore'), 'Grace Wong', '2021-03-15', 'Farah Idris'],
  ['Studio Yusof', 'Architect', 'Kuala Lumpur', tr('Malaysia'), 'Adam Yusof', '2019-09-02', 'Farah Idris'],
  ['Hotel Bayu', 'Hotel', 'Ipoh', tr('Malaysia'), 'Rohana Hassan', '2017-05-22', 'Aisyah Rahman'],
  ['Linh Tran', 'Home', 'Da Nang', tr('Vietnam'), 'Linh Tran', '2026-08-11', 'Zulaikha Noor'],
  ['Kopitiam Dataran', 'Shop', 'Melaka', tr('Malaysia'), 'Zul Karim', '2022-02-08', 'Zulaikha Noor'],
  ['Baan Nok Architects', 'Architect', 'Bangkok', tr('Thailand'), 'Niran Suk', '2023-06-19', 'Farah Idris'],
  ['Clara Fernandez', 'Home', 'Shah Alam', tr('Malaysia'), 'Clara Fernandez', '2026-11-03', 'Zulaikha Noor'],
  ['Mori Bathrooms', 'Shop', 'Osaka', tr('Japan'), 'Kenji Mori', '2020-10-12', 'Farah Idris'],
  ['Firdaus & Sons', 'Shop', 'Johor Bahru', tr('Malaysia'), 'Danial Firdaus', '2016-01-18', 'Aisyah Rahman'],
  ['The Copper Kettle', 'Shop', 'Wellington', tr('New Zealand'), 'Aoife Burke', '2024-04-29', 'Zulaikha Noor'],
  ['Atelier Murni', 'Architect', 'Bandar Seri Begawan', tr('Brunei'), 'Camelia Murni', '2018-11-05', 'Farah Idris'],
  ['Intan Wijaya', 'Home', 'Surabaya', tr('Indonesia'), 'Intan Wijaya', '2026-10-20', 'Zulaikha Noor'],
  ['Northam Bakery', 'Shop', 'Cebu', tr('Philippines'), 'Miguel Reyes', '2025-07-07', 'Farah Idris'],
  ['Chalet Muara', 'Hotel', 'Kuantan', tr('Malaysia'), 'Sofia Tahir', '2020-03-02', 'Aisyah Rahman'],
  ['Ong Build', 'Architect', 'Jurong', tr('Singapore'), 'Charles Ong', '2023-01-23', 'Farah Idris'],
  ['Casa Sokha', 'Hotel', 'Siem Reap', tr('Cambodia'), 'Elena Sok', '2024-09-16', 'Farah Idris'],
  ['Pim Suda', 'Home', 'Chiang Mai', tr('Thailand'), 'Pim Suda', '2026-05-04', 'Zulaikha Noor'],
  ['Lagun Swim Club', 'Hotel', 'Langkawi', tr('Malaysia'), 'Taufik Ramli', '2025-02-10', 'Aisyah Rahman'],
]
const notes: Record<string, Note[]> = {
  ['hotel-bayu']: [
    { id: 'n1', who: 'Aisyah Rahman', when: tr('Yesterday'), text: tr('Rohana wants the last 725 rings before New Year. The van leaves on 29 December at 08:00.') },
    { id: 'n2', who: 'Farah Idris', when: tr('4 December'), text: tr('They may tile the breakfast room in March. Send the Kenanga samples in February.') },
  ],
  ['linh-tran']: [{ id: 'n3', who: 'Daniel Lim', when: tr('Yesterday'), text: tr('The bank refused the payment. I sent a new link and will call after the holidays.') }],
}

/** Two samples of what they buy most, until someone changes the list. */
function samplesOf(name: string) {
  const shape = standing(name).favourite
  return products.get().filter((p) => p.shape === shape).slice(0, 2).map((p) => p.id)
}

export const customers = createStore<Customer[]>(
  rows.map(([name, kind, city, country, contact, since, owner]) => {
    const id = slug(name)
    return { id, name, kind, city, country, contact, since, owner, email: `${slug(contact).split('-')[0]}@${id === slug(contact) ? 'post' : id}.example`, notes: notes[id] ?? [], samples: samplesOf(name) }
  }),
)

export function ordersOf(name: string) {
  return orders.filter((o) => o.customer === name)
}
function sum(list: Order[]) {
  return list.reduce((all, o) => all + o.total, 0)
}

export type Standing = { orders: number; spent: number; late: number; last?: string; favourite?: TileId }
export function standing(name: string): Standing {
  const list = ordersOf(name)
  const pieces = new Map<TileId, number>()
  for (const o of list) pieces.set(o.tile, (pieces.get(o.tile) ?? 0) + o.pieces)
  return {
    orders: list.length, spent: sum(list), late: sum(list.filter((o) => o.status === 'Payment late')),
    last: list.map((o) => o.placed).sort().at(-1), favourite: [...pieces].sort((a, b) => b[1] - a[1])[0]?.[0],
  }
}
