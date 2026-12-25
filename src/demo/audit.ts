import type { AuditEvent, Did } from '@/lib/audit'
import { tr } from '@/lib/i18n'

export { today } from './data'

type Line = [day: string, time: string, who: string, did: Did, part: string, thing: string, more?: Partial<AuditEvent>]
const [ines, teresa, marta, joost, rui] = [tr('Inês Matos'), tr('Teresa Quintela'), tr('Marta Sá'), tr('Joost van Rijn'), tr('Rui Teles')]
const lines: Line[] = [
  ['2026-12-24', '13:52', teresa, 'Changed', tr('Orders'), tr('Order 48213'), { to: '/orders', changes: [{ name: tr('Status'), before: tr('New'), after: tr('In kiln') }] }],
  ['2026-12-24', '13:40', teresa, 'Signed in', tr('Account'), tr('With a code from the phone'), { device: 'Windows, Edge' }],
  ['2026-12-24', '12:18', joost, 'Refused', tr('Finance'), tr('Finance dashboard'), { note: tr('Joost’s role can’t open this page.'), device: 'Android, Chrome' }],
  ['2026-12-24', '11:05', ines, 'Changed', tr('Roles'), tr('Maker'), { to: '/team/roles/maker', changes: [{ name: tr('Products'), before: tr('See'), after: tr('See, change') }, { name: tr('Files'), before: tr('Nothing'), after: tr('See') }] }],
  ['2026-12-24', '10:47', ines, 'Added', tr('People'), tr('Ana Reis'), { to: '/team', changes: [{ name: tr('Role'), after: tr('Maker') }, { name: tr('Status'), after: tr('Invited') }] }],
  ['2026-12-24', '09:12', marta, 'Downloaded', tr('Customers'), tr('Customer list, 24 rows'), { to: '/customers', note: tr('Asked for by the accountant.') }],
  ['2026-12-23', '17:52', marta, 'Signed in', tr('Account'), tr('With a code from the phone'), { device: 'Mac, Safari' }],
  ['2026-12-23', '16:30', rui, 'Changed', tr('Products'), tr('Alfama arc, blue'), { to: '/products', changes: [{ name: tr('Pieces, 14 cm'), before: '1,240', after: '1,180' }] }],
  ['2026-12-23', '15:09', marta, 'Changed', tr('Invoices'), tr('Invoice 2026-0912'), { to: '/invoices/2026-0912', changes: [{ name: tr('Days to pay'), before: '30', after: '14' }] }],
  ['2026-12-22', '18:20', ines, 'Deleted', tr('Invoices'), tr('Draft for Studio Oduya'), { note: tr('Made twice.') }],
  ['2026-12-22', '11:31', tr('Someone unknown'), 'Refused', tr('Account'), 'marta@metadata.example', { note: tr('Wrong password, five times. The account was closed for 15 minutes.'), ip: '203.0.113.77', device: 'Linux, Firefox' }],
  ['2026-12-21', '14:02', ines, 'Changed', tr('People'), tr('Nuno Faria'), { to: '/team', changes: [{ name: tr('Status'), before: tr('Active'), after: tr('Paused') }] }],
  ['2026-12-21', '09:00', teresa, 'Downloaded', tr('Reports'), tr('Stock report, November'), { to: '/reports/stock' }],
  ['2026-12-18', '16:44', marta, 'Changed', tr('Customers'), tr('Hotel Brisa'), { to: '/customers', changes: [{ name: tr('Phone'), before: '+351 220 000 101', after: '+351 220 000 118' }, { name: tr('Contact'), before: tr('Nobody'), after: tr('Rita Brandão') }] }],
  ['2026-12-17', '10:15', ines, 'Changed', tr('Settings'), tr('Signing in'), { to: '/settings/security', changes: [{ name: tr('Code from the phone'), before: tr('Optional'), after: tr('Required') }] }],
]
export const startEvents: AuditEvent[] = lines.map(([day, time, who, did, part, thing, more], i) => ({ id: String(4900 - i), day, time, who, did, part, thing, ip: `10.0.4.${11 + (i % 6)}`, device: 'Mac, Chrome', ...more }))
