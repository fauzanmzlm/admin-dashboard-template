import { place, type Spot } from '@/lib/place'

export type Shop = { name: string; kind: 'Workshop' | 'Showroom' | 'Stockist'; street: string; hours: string; spot: Spot }
export const shops: Shop[] = [
  { name: 'Porto', kind: 'Workshop', street: 'Rua do Forno 18', hours: 'Monday to Friday, 08:00 to 17:00', spot: place(-8.61, 41.15) },
  { name: 'Lisbon', kind: 'Showroom', street: 'Rua da Alfama 42', hours: 'Every day, 10:00 to 19:00', spot: place(-9.14, 38.72) },
  { name: 'Madrid', kind: 'Stockist', street: 'Calle del Barro 7', hours: 'Monday to Saturday, 10:00 to 20:00', spot: place(-3.7, 40.42) },
  { name: 'Paris', kind: 'Stockist', street: 'Rue des Carreaux 11', hours: 'Tuesday to Saturday, 11:00 to 19:00', spot: place(2.35, 48.86) },
  { name: 'London', kind: 'Showroom', street: 'Kiln Yard 3', hours: 'Monday to Saturday, 10:00 to 18:00', spot: place(-0.13, 51.51) },
  { name: 'Amsterdam', kind: 'Stockist', street: 'Tegelkade 96', hours: 'Tuesday to Sunday, 10:00 to 18:00', spot: place(4.9, 52.37) },
  { name: 'Stockholm', kind: 'Stockist', street: 'Kakelgatan 5', hours: 'Monday to Friday, 10:00 to 18:00', spot: place(18.07, 59.33) },
]

/** The month's orders in Europe, spread around the cities they came from. */
const cities: [city: string, lng: number, lat: number, orders: number][] = [
  ['Porto', -8.5, 41.2, 19], ['Lisbon', -9.0, 38.9, 18], ['Faro', -7.95, 37.15, 9],
  ['Madrid', -3.7, 40.4, 9], ['Barcelona', 1.9, 41.6, 8], ['Seville', -5.95, 37.4, 5],
  ['Paris', 2.35, 48.85, 9], ['Lyon', 4.8, 45.75, 5], ['Bordeaux', -0.5, 44.85, 4],
  ['London', -0.1, 51.5, 17], ['Manchester', -2.2, 53.45, 8], ['Edinburgh', -3.3, 55.85, 6],
  ['Amsterdam', 4.95, 52.3, 9], ['Eindhoven', 5.5, 51.5, 5], ['Stockholm', 17.8, 59.35, 5], ['Malmö', 13.3, 55.7, 4],
]
export type Drop = { id: string; city: string; spot: Spot }
export const drops: Drop[] = cities.flatMap(([city, lng, lat, orders]) =>
  Array.from({ length: orders }, (_, i) => {
    // A spiral, so the dots are spread evenly and are the same on every visit.
    const far = 0.07 * Math.sqrt(i)
    return { id: `${city} ${i + 1}`, city, spot: place(lng + Math.cos(i * 2.4) * far * 1.5, lat + Math.sin(i * 2.4) * far) }
  }),
)

export type Stop = { name: string; what: string; time: string; hour: number; spot: Spot }
/** The van to Nordhavn Bakery. Hours count from the start of the trip. */
export const stops: Stop[] = [
  { name: 'Porto', what: 'Left the workshop', time: 'Mon 08:00', hour: 0, spot: place(-8.61, 41.15) },
  { name: 'Bordeaux', what: 'Dropped 320 Belem star', time: 'Mon 19:30', hour: 11.5, spot: place(-0.58, 44.84) },
  { name: 'Paris', what: 'Dropped samples at the stockist', time: 'Tue 13:00', hour: 29, spot: place(2.35, 48.86) },
  { name: 'Hamburg', what: 'Night stop', time: 'Tue 22:30', hour: 38.5, spot: place(9.99, 53.55) },
  { name: 'Copenhagen', what: 'Nordhavn Bakery, 880 Belem star', time: 'Wed 13:00', hour: 53, spot: place(12.59, 55.71) },
]
/** Points along the road. The hour says when the van is there. */
export const road: { hour: number; spot: Spot }[] = ([
  [0, -8.61, 41.15], [1.6, -7.5, 41.75], [3.5, -5.6, 41.7], [5.4, -3.7, 42.34], [7.6, -2.0, 43.3], [9.2, -1.45, 43.5], [11.5, -0.58, 44.84], [24.5, -0.58, 44.84],
  [25.8, 0.34, 46.58], [27.4, 0.69, 47.39], [29, 2.35, 48.86], [30, 2.35, 48.86], [31.9, 3.06, 50.63], [33.2, 4.4, 51.2], [34.6, 6.1, 52.2], [36.6, 8.8, 53.08], [38.5, 9.99, 53.55], [48, 9.99, 53.55],
  [49.4, 9.45, 54.8], [50.4, 9.75, 55.5], [51.6, 11.1, 55.35], [53, 12.59, 55.71],
] as const).map(([hour, lng, lat]) => ({ hour, spot: place(lng, lat) }))
