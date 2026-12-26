/** Turns longitude and latitude into a spot on src/demo/maps/malaysia.json (a Mercator map). */
const rad = Math.PI / 180
const up = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2))

export type Spot = readonly [x: number, y: number]
export const place = (lng: number, lat: number): Spot => [550 + 2100 * (lng - 109.3) * rad, 330 - 2100 * (up(lat) - up(4))]
