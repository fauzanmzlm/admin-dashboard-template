import { applications, kinds, sentOn } from '@/demo/applications'
import { orders, today } from '@/demo/data'
import { levelOf, products, stockOf } from '@/demo/products'
import { addDays, addMonths, daysBetween, monthName } from '@/lib/dates'
import { count, money } from '@/lib/format'
import { tr } from '@/lib/i18n'

export type ReportId = 'sales' | 'stock' | 'applications'
export type Report = { title: string; summary: string; heads: string[]; /** The first cell names the row. The others line up as numbers. */ rows: string[][]; total?: string[] }
export const reportNames: Record<ReportId, string> = { sales: tr('Sales report'), stock: tr('Stock report'), applications: tr('Report on applications') }
/** Stock is always as it is today. The others are for one month. */
export const monthly = (id: ReportId) => id !== 'stock'

/** Works a report out from the demo data. Replace it with a call to your server. */
export function report(id: ReportId, month: string): Report {
  const within = (day?: string) => !!day && day >= month && day < addMonths(month, 1)
  if (id === 'sales') {
    const list = orders.filter((o) => within(o.placed))
    const cities = [...Map.groupBy(list, (o) => o.city)].map(([city, all]) => ({ city, n: all.length, pieces: all.reduce((s, o) => s + o.pieces, 0), total: all.reduce((s, o) => s + o.total, 0) })).sort((a, b) => b.total - a.total)
    const [pieces, total] = [cities.reduce((s, c) => s + c.pieces, 0), cities.reduce((s, c) => s + c.total, 0)]
    return {
      title: tr('Sales in {month}', { month: monthName(month) }),
      summary: cities[0] ? tr('{n} orders came in, worth {total}. {city} bought the most, with {best}.', { n: count(list.length), total: money(total), city: cities[0].city, best: money(cities[0].total) }) : tr('No orders came in this month.'),
      heads: [tr('City'), tr('Orders'), tr('Pieces'), tr('Total')], rows: cities.map((c) => [c.city, count(c.n), count(c.pieces), money(c.total)]), total: [tr('Total'), count(list.length), count(pieces), money(total)],
    }
  }
  if (id === 'stock') {
    const list = products.get().filter((p) => p.state === 'On sale')
    const low = list.filter((p) => levelOf(p) !== 'In stock').length
    const all = list.reduce((s, p) => s + stockOf(p), 0)
    return {
      title: tr('Stock today'), summary: tr('{n} products are on sale, with {all} pieces in stock. {low} of them need a firing soon.', { n: list.length, all: count(all), low }),
      heads: [tr('Product'), tr('Sizes'), tr('Pieces'), tr('Status')], rows: list.map((p) => [p.name, count(p.sizes.length), count(stockOf(p)), tr(levelOf(p))]), total: [tr('Total'), count(list.reduce((s, p) => s + p.sizes.length, 0)), count(all), ''],
    }
  }
  const list = applications.get().filter((a) => within(sentOn(a)))
  const yes = list.filter((a) => a.state === 'Approved').length
  const open = (all: typeof list) => all.filter((a) => !['Approved', 'Turned down', 'Withdrawn'].includes(a.state)).length
  const no = (all: typeof list) => all.filter((a) => a.state === 'Turned down').length
  return {
    title: tr('Applications in {month}', { month: monthName(month) }), summary: tr('{n} applications came in. {yes} are approved so far, and {open} are still open.', { n: list.length, yes, open: open(list) }),
    heads: [tr('Kind'), tr('Sent'), tr('Approved'), tr('Turned down'), tr('Open')],
    rows: kinds.map((k) => { const of = list.filter((a) => a.kind === k.id); return [k.name, of.length, of.filter((a) => a.state === 'Approved').length, no(of), open(of)].map(String) }), total: [tr('Total'), list.length, yes, no(list), open(list)].map(String),
  }
}
export const lastDay = (month: string) => { const end = addDays(addMonths(month, 1), -1); return daysBetween(end, today) < 0 ? today : end }
