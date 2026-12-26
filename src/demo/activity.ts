import { tr } from '@/lib/i18n'

export type Change = { day: string; time: string; who: string; did: string; more?: string; kind: 'order' | 'firing' | 'edit' | 'access' | 'problem' }
export const activity: Change[] = [
  { day: tr('Today'), time: '14:02', who: 'Studio Yusof', did: tr('placed order 48212'), more: tr('360 Sireh leaf, RM2,412'), kind: 'order' },
  { day: tr('Today'), time: '13:40', who: 'Michelle Tan', did: tr('changed the price of Kenanga star'), more: tr('From RM6.90 to RM7.20'), kind: 'edit' },
  { day: tr('Today'), time: '12:00', who: 'Suresh Kumar', did: tr('started kiln 4'), more: tr('Telaga ring, until 21:30'), kind: 'firing' },
  { day: tr('Today'), time: '08:12', who: 'Aisyah Rahman', did: tr('signed in on a new phone'), more: tr('iPhone in Ipoh'), kind: 'access' },
  { day: tr('Yesterday'), time: '17:20', who: 'Michelle Tan', did: tr('added the new collection'), kind: 'edit' },
  { day: tr('Yesterday'), time: '16:05', who: 'Farah Idris', did: tr('created order 48211'), more: tr('520 Kenanga star for Atelier Murni'), kind: 'order' },
  { day: tr('Yesterday'), time: '10:15', who: 'Linh Tran', did: tr('had a payment refused'), more: tr('RM571, card limit reached'), kind: 'problem' },
  { day: tr('Yesterday'), time: '09:05', who: 'Suresh Kumar', did: tr('unloaded kiln 3'), more: tr('640 tiles, 7 broken'), kind: 'firing' },
  { day: tr('Tuesday'), time: '16:20', who: 'Hafiz Osman', did: tr('booked the Hotel Bayu delivery'), more: tr('29 December at 08:00'), kind: 'order' },
  { day: tr('Tuesday'), time: '11:30', who: 'Aisyah Rahman', did: tr('made Farah Idris a manager'), kind: 'access' },
  { day: tr('Tuesday'), time: '08:45', who: 'Suresh Kumar', did: tr('moved a firing to kiln 2'), more: tr('Kiln 1 was still too warm'), kind: 'firing' },
  { day: tr('Monday'), time: '15:10', who: 'Daniel Lim', did: 'sent 14 invoices', kind: 'order' },
  { day: tr('Monday'), time: '09:20', who: 'Michelle Tan', did: tr('renamed a glaze'), more: tr('Sea green is now Celadon'), kind: 'edit' },
]
