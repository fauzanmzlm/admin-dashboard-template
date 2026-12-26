import type { Place } from '@/ui/address-fields'

const places: Place[] = [
  ['12 Jalan Bunga Raya', '30000', 'Ipoh'], ['48 Jalan Bunga Raya', '50480', 'Kuala Lumpur'], ['8 Jalan Bunga Tanjung', '50480', 'Kuala Lumpur'], ['27 Lebuh Bunga', '10200', 'George Town'],
  ['3 Lorong Bunga Cempaka', '93350', 'Kuching'], ['15 Jalan Telawi', '59100', 'Kuala Lumpur'], ['210 Jalan Tanur', '30000', 'Ipoh'], ['7 Jalan Pantai', '25050', 'Kuantan'],
].map(([street = '', postcode = '', city = ''], i) => ({ id: `a${i}`, street, postcode, city }))

const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
/** Stands in for an address service. Ask yours here. */
export async function findAddress(words: string, signal: AbortSignal) {
  await new Promise((done) => setTimeout(done, 300))
  signal.throwIfAborted()
  return places.filter((p) => plain(words).split(/\s+/).every((w) => plain(`${p.street} ${p.postcode} ${p.city}`).includes(w)))
}
