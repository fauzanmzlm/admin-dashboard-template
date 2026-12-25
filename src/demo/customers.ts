import { createStore } from '@/lib/store'
import { type Order, orders } from './data'
import { products } from './products'
import type { TileId } from './tiles'

export type Kind = 'Architect' | 'Hotel' | 'Shop' | 'Home'
export const kinds: Kind[] = ['Architect', 'Hotel', 'Shop', 'Home']
export type Note = { id: string; who: string; when: string; text: string }
export type Customer = { id: string; name: string; kind: Kind; city: string; country: string; contact: string; email: string; since: string; owner: string; notes: Note[]; /** The products they have a sample of. */ samples?: string[] }

/** Turns a name into the last part of an address: "Kessler Bäder" becomes "kessler-bader". */
export const slug = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const rows: [name: string, kind: Kind, city: string, country: string, contact: string, since: string, owner: string][] = [
  ['Marlow & Finch Interiors', 'Architect', 'Bristol', 'United Kingdom', 'Hannah Marlow', '2021-03-15', 'Marta Sá'],
  ['Studio Oduya', 'Architect', 'Lisbon', 'Portugal', 'Ade Oduya', '2019-09-02', 'Marta Sá'],
  ['Hotel Brisa', 'Hotel', 'Porto', 'Portugal', 'Rita Brandão', '2017-05-22', 'Inês Matos'],
  ['Greta Lindqvist', 'Home', 'Malmö', 'Sweden', 'Greta Lindqvist', '2026-08-11', 'Beatriz Lobo'],
  ['Cantina do Largo', 'Shop', 'Évora', 'Portugal', 'Zé Carvalho', '2022-02-08', 'Beatriz Lobo'],
  ['Baan Nok Architects', 'Architect', 'Rotterdam', 'Netherlands', 'Niran Suk', '2023-06-19', 'Marta Sá'],
  ['Clara Nogueira', 'Home', 'Coimbra', 'Portugal', 'Clara Nogueira', '2026-11-03', 'Beatriz Lobo'],
  ['Kessler Bäder', 'Shop', 'Leipzig', 'Germany', 'Jonas Kessler', '2020-10-12', 'Marta Sá'],
  ['Ferreira & Filhos', 'Shop', 'Faro', 'Portugal', 'Duarte Ferreira', '2016-01-18', 'Inês Matos'],
  ['The Copper Kettle', 'Shop', 'Galway', 'Ireland', 'Aoife Burke', '2024-04-29', 'Beatriz Lobo'],
  ['Atelier Moreau', 'Architect', 'Lyon', 'France', 'Camille Moreau', '2018-11-05', 'Marta Sá'],
  ['Ines Vidal', 'Home', 'Valencia', 'Spain', 'Ines Vidal', '2026-10-20', 'Beatriz Lobo'],
  ['Nordhavn Bakery', 'Shop', 'Aarhus', 'Denmark', 'Mikkel Holm', '2025-07-07', 'Marta Sá'],
  ['Pousada da Ria', 'Hotel', 'Aveiro', 'Portugal', 'Sofia Tavares', '2020-03-02', 'Inês Matos'],
  ['Okafor Build', 'Architect', 'Leeds', 'United Kingdom', 'Chidi Okafor', '2023-01-23', 'Marta Sá'],
  ['Casa Tramonto', 'Hotel', 'Bari', 'Italy', 'Elena Greco', '2024-09-16', 'Marta Sá'],
  ['Pim Dekker', 'Home', 'Utrecht', 'Netherlands', 'Pim Dekker', '2026-05-04', 'Beatriz Lobo'],
  ['Lagoa Swim Club', 'Hotel', 'Braga', 'Portugal', 'Tiago Lagoa', '2025-02-10', 'Inês Matos'],
]
const notes: Record<string, Note[]> = {
  'hotel-brisa': [
    { id: 'n1', who: 'Inês Matos', when: 'Yesterday', text: 'Rita wants the last 725 rings before New Year. The van leaves on 29 December at 08:00.' },
    { id: 'n2', who: 'Marta Sá', when: '4 December', text: 'They may tile the breakfast room in spring. Send the Belem samples in February.' },
  ],
  'greta-lindqvist': [{ id: 'n3', who: 'Nuno Faria', when: 'Yesterday', text: 'The bank refused the payment. I sent a new link and will call after the holidays.' }],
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
