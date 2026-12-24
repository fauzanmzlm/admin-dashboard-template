/** Turns longitude and latitude into a spot on src/demo/maps/europe-wide.json (a conic conformal map). */
const rad = Math.PI / 180
const t = (lat: number) => Math.tan(Math.PI / 4 + (lat * rad) / 2)
const [low, high] = [40, 60]
const n = Math.log(Math.cos(low * rad) / Math.cos(high * rad)) / Math.log(t(high) / t(low))
const f = (Math.cos(low * rad) * t(low) ** n) / n
const raw = (lng: number, lat: number) => {
  const r = f / t(lat) ** n
  return [r * Math.sin(n * lng * rad), f - r * Math.cos(n * lng * rad)] as const
}
const [middleX, middleY] = raw(0, 52.5)

export type Spot = readonly [x: number, y: number]
export function place(lng: number, lat: number): Spot {
  const [x, y] = raw(lng - 8, lat)
  return [520 + 870 * (x - middleX), 310 - 870 * (y - middleY)]
}
