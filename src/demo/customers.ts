import { tr } from '@/lib/i18n'
import { createStore } from '@/lib/store'
import { type Order, orders } from './data'
import { land } from './names'
import { products } from './products'
import type { TileId } from './tiles'

export type Kind = 'Architect' | 'Hotel' | 'Shop' | 'Home'
export const kinds: Kind[] = ['Architect', 'Hotel', 'Shop', 'Home']
export type Note = { id: string; who: string; when: string; text: string }
export type Customer = { id: string; name: string; kind: Kind; city: string; country: string; contact: string; email: string; since: string; owner: string; notes: Note[]; /** The products they have a sample of. */ samples?: string[] }

/** Turns a name into the last part of an address: "Kessler Bäder" becomes "kessler-bader". */
export const slug = (name: string) => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const rows: [name: string, kind: Kind, city: string, country: string, contact: string, since: string, owner: string][] = [
  [tr('Marlow & Finch Interiors'), 'Architect', tr('Bristol'), tr(land('United Kingdom')), tr('Hannah Marlow'), '2021-03-15', tr('Marta Sá')],
  [tr('Studio Oduya'), 'Architect', tr('Lisbon'), tr(land('Portugal')), tr('Ade Oduya'), '2019-09-02', tr('Marta Sá')],
  [tr('Hotel Brisa'), 'Hotel', tr('Porto'), tr(land('Portugal')), tr('Rita Brandão'), '2017-05-22', tr('Inês Matos')],
  [tr('Greta Lindqvist'), 'Home', tr('Malmö'), tr(land('Sweden')), tr('Greta Lindqvist'), '2026-08-11', tr('Beatriz Lobo')],
  [tr('Cantina do Largo'), 'Shop', tr('Évora'), tr(land('Portugal')), tr('Zé Carvalho'), '2022-02-08', tr('Beatriz Lobo')],
  ['Baan Nok Architects', 'Architect', tr('Rotterdam'), tr(land('Netherlands')), 'Niran Suk', '2023-06-19', tr('Marta Sá')],
  [tr('Clara Nogueira'), 'Home', tr('Coimbra'), tr(land('Portugal')), tr('Clara Nogueira'), '2026-11-03', tr('Beatriz Lobo')],
  [tr('Kessler Bäder'), 'Shop', tr('Leipzig'), tr(land('Germany')), tr('Jonas Kessler'), '2020-10-12', tr('Marta Sá')],
  [tr('Ferreira & Filhos'), 'Shop', tr('Faro'), tr(land('Portugal')), tr('Duarte Ferreira'), '2016-01-18', tr('Inês Matos')],
  ['The Copper Kettle', 'Shop', tr('Galway'), tr(land('Ireland')), 'Aoife Burke', '2024-04-29', tr('Beatriz Lobo')],
  [tr('Atelier Moreau'), 'Architect', tr('Lyon'), tr(land('France')), tr('Camille Moreau'), '2018-11-05', tr('Marta Sá')],
  [tr('Ines Vidal'), 'Home', tr('Valencia'), tr(land('Spain')), tr('Ines Vidal'), '2026-10-20', tr('Beatriz Lobo')],
  [tr('Nordhavn Bakery'), 'Shop', tr('Aarhus'), tr(land('Denmark')), tr('Mikkel Holm'), '2025-07-07', tr('Marta Sá')],
  [tr('Pousada da Ria'), 'Hotel', tr('Aveiro'), tr(land('Portugal')), tr('Sofia Tavares'), '2020-03-02', tr('Inês Matos')],
  [tr('Okafor Build'), 'Architect', tr('Leeds'), tr(land('United Kingdom')), tr('Chidi Okafor'), '2023-01-23', tr('Marta Sá')],
  [tr('Casa Tramonto'), 'Hotel', tr('Bari'), tr(land('Italy')), tr('Elena Greco'), '2024-09-16', tr('Marta Sá')],
  [tr('Pim Dekker'), 'Home', tr('Utrecht'), tr(land('Netherlands')), tr('Pim Dekker'), '2026-05-04', tr('Beatriz Lobo')],
  [tr('Lagoa Swim Club'), 'Hotel', tr('Braga'), tr(land('Portugal')), tr('Tiago Lagoa'), '2025-02-10', tr('Inês Matos')],
]
const notes: Record<string, Note[]> = {
  [tr('hotel-brisa')]: [
    { id: 'n1', who: tr('Inês Matos'), when: tr('Yesterday'), text: tr('Rita wants the last 725 rings before New Year. The van leaves on 29 December at 08:00.') },
    { id: 'n2', who: tr('Marta Sá'), when: tr('4 December'), text: tr('They may tile the breakfast room in spring. Send the Belem samples in February.') },
  ],
  [tr('greta-lindqvist')]: [{ id: 'n3', who: tr('Nuno Faria'), when: tr('Yesterday'), text: tr('The bank refused the payment. I sent a new link and will call after the holidays.') }],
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
