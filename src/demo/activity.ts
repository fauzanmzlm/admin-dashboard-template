export type Change = { day: string; time: string; who: string; did: string; more?: string; kind: 'order' | 'firing' | 'edit' | 'access' | 'problem' }
export const activity: Change[] = [
  { day: 'Today', time: '14:02', who: 'Studio Oduya', did: 'placed order 48212', more: '360 Tejo leaf, €2,412', kind: 'order' },
  { day: 'Today', time: '13:40', who: 'Teresa Quintela', did: 'changed the price of Belem star', more: 'From €6.90 to €7.20', kind: 'edit' },
  { day: 'Today', time: '12:00', who: 'Joost van Rijn', did: 'started kiln 4', more: 'Rossio ring, until 21:30', kind: 'firing' },
  { day: 'Today', time: '08:12', who: 'Inês Matos', did: 'signed in on a new phone', more: 'iPhone in Porto', kind: 'access' },
  { day: 'Yesterday', time: '17:20', who: 'Teresa Quintela', did: 'added the winter collection', kind: 'edit' },
  { day: 'Yesterday', time: '16:05', who: 'Marta Sá', did: 'created order 48211', more: '520 Belem star for Atelier Moreau', kind: 'order' },
  { day: 'Yesterday', time: '10:15', who: 'Greta Lindqvist', did: 'had a payment refused', more: '€571, card limit reached', kind: 'problem' },
  { day: 'Yesterday', time: '09:05', who: 'Joost van Rijn', did: 'unloaded kiln 3', more: '640 tiles, 7 broken', kind: 'firing' },
  { day: 'Tuesday', time: '16:20', who: 'Rui Teles', did: 'booked the Hotel Brisa delivery', more: '29 December at 08:00', kind: 'order' },
  { day: 'Tuesday', time: '11:30', who: 'Inês Matos', did: 'made Marta Sá a manager', kind: 'access' },
  { day: 'Tuesday', time: '08:45', who: 'Joost van Rijn', did: 'moved a firing to kiln 2', more: 'Kiln 1 was still too warm', kind: 'firing' },
  { day: 'Monday', time: '15:10', who: 'Nuno Faria', did: 'sent 14 invoices', kind: 'order' },
  { day: 'Monday', time: '09:20', who: 'Teresa Quintela', did: 'renamed a glaze', more: 'Sea green is now Celadon', kind: 'edit' },
]
