import { place, type Spot } from '@/lib/place'

export type Shop = { name: string; kind: 'Workshop' | 'Showroom' | 'Stockist'; street: string; hours: string; spot: Spot }
export const shops: Shop[] = [
  { name: 'Ipoh', kind: 'Workshop', street: '18 Jalan Tanur', hours: 'Monday to Friday, 8:00 am to 5:00 pm', spot: place(101.08, 4.6) },
  { name: 'Kuala Lumpur', kind: 'Showroom', street: '42 Jalan Telawi', hours: 'Every day, 10:00 am to 7:00 pm', spot: place(101.69, 3.14) },
  { name: 'George Town', kind: 'Stockist', street: '27 Lebuh Bunga', hours: 'Monday to Saturday, 10:00 am to 8:00 pm', spot: place(100.34, 5.41) },
  { name: 'Johor Bahru', kind: 'Stockist', street: '11 Jalan Seramik', hours: 'Tuesday to Saturday, 11:00 am to 7:00 pm', spot: place(103.74, 1.49) },
  { name: 'Kota Bharu', kind: 'Stockist', street: '5 Jalan Jubin', hours: 'Sunday to Thursday, 10:00 am to 6:00 pm', spot: place(102.24, 6.12) },
  { name: 'Kuching', kind: 'Stockist', street: '96 Jalan Tembikar', hours: 'Tuesday to Sunday, 10:00 am to 6:00 pm', spot: place(110.35, 1.55) },
  { name: 'Kota Kinabalu', kind: 'Showroom', street: '3 Lorong Tanur', hours: 'Monday to Saturday, 10:00 am to 6:00 pm', spot: place(116.08, 5.98) },
]

/** The month's orders, spread around the cities they came from. */
const cities: [city: string, lng: number, lat: number, orders: number][] = [
  ['Kuala Lumpur', 101.69, 3.14, 19], ['Shah Alam', 101.4, 3.05, 9], ['Ipoh', 101.08, 4.6, 18], ['George Town', 100.4, 5.38, 17], ['Alor Setar', 100.4, 6.12, 5],
  ['Seremban', 101.94, 2.73, 5], ['Melaka', 102.27, 2.24, 9], ['Johor Bahru', 103.7, 1.55, 17], ['Kuantan', 103.25, 3.8, 8], ['Kuala Terengganu', 103.08, 5.3, 4], ['Kota Bharu', 102.24, 6.05, 5],
  ['Kuching', 110.35, 1.5, 9], ['Miri', 114.02, 4.36, 4], ['Kota Kinabalu', 116.12, 5.95, 8], ['Sandakan', 118.0, 5.82, 3],
]
export type Drop = { id: string; city: string; spot: Spot }
export const drops: Drop[] = cities.flatMap(([city, lng, lat, orders]) =>
  Array.from({ length: orders }, (_, i) => {
    // A spiral, so the dots are spread evenly and are the same on every visit.
    const far = 0.03 * Math.sqrt(i)
    return { id: `${city} ${i + 1}`, city, spot: place(lng + Math.cos(i * 2.4) * far, lat + Math.sin(i * 2.4) * far) }
  }),
)

export type Stop = { name: string; what: string; time: string; hour: number; spot: Spot }
/** The van to Chalet Muara. Hours count from the start of the trip. */
export const stops: Stop[] = [
  { name: 'Ipoh', what: 'Left the workshop', time: 'Mon 8:00 am', hour: 0, spot: place(101.08, 4.6) },
  { name: 'Kuala Lumpur', what: 'Dropped samples at the showroom', time: 'Mon 10:45 am', hour: 2.75, spot: place(101.69, 3.14) },
  { name: 'Melaka', what: 'Dropped 320 Kenanga star', time: 'Mon 2:00 pm', hour: 6, spot: place(102.27, 2.24) },
  { name: 'Johor Bahru', what: 'Night stop', time: 'Mon 5:45 pm', hour: 9.75, spot: place(103.74, 1.49) },
  { name: 'Kuantan', what: 'Chalet Muara, 1,800 Kenanga star', time: 'Tue 1:00 pm', hour: 29, spot: place(103.33, 3.81) },
]
/** Points along the road. The hour says when the van is there. */
export const road: { hour: number; spot: Spot }[] = ([
  [0, 101.08, 4.6], [0.7, 101.28, 4.18], [1.5, 101.52, 3.7], [2.2, 101.57, 3.32], [2.75, 101.69, 3.14], [4, 101.69, 3.14],
  [4.7, 101.86, 2.75], [5.4, 102.18, 2.44], [6, 102.27, 2.24], [6.75, 102.27, 2.24], [7.6, 102.68, 2.12], [8.4, 103.05, 1.95], [9.1, 103.42, 1.66], [9.75, 103.74, 1.49],
  [24, 103.74, 1.49], [24.8, 103.87, 1.75], [25.6, 103.82, 2.43], [26.5, 103.48, 2.8], [27.4, 103.38, 3.2], [28.2, 103.42, 3.52], [29, 103.33, 3.81],
] as const).map(([hour, lng, lat]) => ({ hour, spot: place(lng, lat) }))
