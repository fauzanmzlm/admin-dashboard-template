import { tr } from '@/lib/i18n'
import type { Place } from '@/ui/address-fields'

export const addressCountries = [{ value: 'PT', label: 'Portugal' }, { value: 'ES', label: 'Spain' }, { value: 'NL', label: 'Netherlands' }, { value: 'GB', label: 'United Kingdom' }, { value: 'MY', label: 'Malaysia' }]
const places: Place[] = [
  ['Rua das Flores 12', '4050-262', tr('Porto'), 'PT'], ['Rua das Flores 48', '1200-195', tr('Lisbon'), 'PT'], ['Rua do Almada 210', '4050-032', tr('Porto'), 'PT'], ['Avenida da Boavista 1300', '4100-130', tr('Porto'), 'PT'],
  ['Calle de las Flores 7', '28013', 'Madrid', 'ES'], ['Bloemgracht 82', '1015 TM', 'Amsterdam', 'NL'], ['Flower Lane 3', 'NW7 2JN', 'London', 'GB'],
  ['12 Jalan Bunga Raya', '30000', 'Ipoh', 'MY'], ['8 Jalan Bunga Tanjung', '50480', 'Kuala Lumpur', 'MY'], ['27 Lebuh Bunga', '10200', 'George Town', 'MY'],
].map(([street = '', postcode = '', city = '', country = ''], i) => ({ id: `a${i}`, street, postcode, city, country }))

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Stands in for an address service. Ask yours here. */
export async function findAddress(words: string, signal: AbortSignal) {
  await new Promise((done) => setTimeout(done, 300))
  signal.throwIfAborted()
  return places.filter((p) => plain(words).split(/\s+/).every((w) => plain(`${p.street} ${p.postcode} ${p.city}`).includes(w)))
}
