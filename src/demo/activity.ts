import { tr } from '@/lib/i18n'

export type Change = { day: string; time: string; who: string; did: string; more?: string; kind: 'order' | 'firing' | 'edit' | 'access' | 'problem' }
export const activity: Change[] = [
  { day: tr('Today'), time: '14:02', who: tr('Studio Oduya'), did: tr('placed order 48212'), more: tr('360 Tejo leaf, €2,412'), kind: 'order' },
  { day: tr('Today'), time: '13:40', who: tr('Teresa Quintela'), did: tr('changed the price of Belem star'), more: tr('From €6.90 to €7.20'), kind: 'edit' },
  { day: tr('Today'), time: '12:00', who: tr('Joost van Rijn'), did: tr('started kiln 4'), more: tr('Rossio ring, until 21:30'), kind: 'firing' },
  { day: tr('Today'), time: '08:12', who: tr('Inês Matos'), did: tr('signed in on a new phone'), more: tr('iPhone in Porto'), kind: 'access' },
  { day: tr('Yesterday'), time: '17:20', who: tr('Teresa Quintela'), did: tr('added the winter collection'), kind: 'edit' },
  { day: tr('Yesterday'), time: '16:05', who: tr('Marta Sá'), did: tr('created order 48211'), more: tr('520 Belem star for Atelier Moreau'), kind: 'order' },
  { day: tr('Yesterday'), time: '10:15', who: tr('Greta Lindqvist'), did: tr('had a payment refused'), more: tr('€571, card limit reached'), kind: 'problem' },
  { day: tr('Yesterday'), time: '09:05', who: tr('Joost van Rijn'), did: tr('unloaded kiln 3'), more: tr('640 tiles, 7 broken'), kind: 'firing' },
  { day: tr('Tuesday'), time: '16:20', who: tr('Rui Teles'), did: tr('booked the Hotel Brisa delivery'), more: tr('29 December at 08:00'), kind: 'order' },
  { day: tr('Tuesday'), time: '11:30', who: tr('Inês Matos'), did: tr('made Marta Sá a manager'), kind: 'access' },
  { day: tr('Tuesday'), time: '08:45', who: tr('Joost van Rijn'), did: tr('moved a firing to kiln 2'), more: tr('Kiln 1 was still too warm'), kind: 'firing' },
  { day: tr('Monday'), time: '15:10', who: tr('Nuno Faria'), did: 'sent 14 invoices', kind: 'order' },
  { day: tr('Monday'), time: '09:20', who: tr('Teresa Quintela'), did: tr('renamed a glaze'), more: tr('Sea green is now Celadon'), kind: 'edit' },
]
