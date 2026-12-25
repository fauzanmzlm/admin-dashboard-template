/** Round numbers for a scale that holds both ends, such as 0, 50, 100. */
export function ticks([low, high]: readonly [number, number], about = 5) {
  if (high <= low) return [low, low + 1]
  const rough = (high - low) / about
  const size = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5, 10].find((s) => s * size >= rough) ?? 10) * size
  const first = Math.floor(low / step + 1e-9)
  const last = Math.ceil(high / step - 1e-9)
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)))
}

/** What a box plot draws. Values far outside the middle half are kept apart as `odd`. */
export function spread(values: number[]) {
  const all = values.toSorted((a, b) => a - b)
  const at = (share: number) => {
    const place = (all.length - 1) * share
    const [a = 0, b = a] = [all[Math.floor(place)], all[Math.ceil(place)]]
    return a + (b - a) * (place % 1)
  }
  const [low, middle, high] = [at(0.25), at(0.5), at(0.75)]
  const reach = (high - low) * 1.5
  const usual = all.filter((v) => v >= low - reach && v <= high + reach)
  return { least: usual[0] ?? 0, low, middle, high, most: usual.at(-1) ?? 0, odd: all.filter((v) => v < low - reach || v > high + reach) }
}

/** Moves labels apart until none are closer than `gap`, keeping their order and staying near where they belong. */
export function apart(places: number[], gap: number, [first, last]: [number, number]) {
  const order = places.map((at, i) => ({ at, i })).toSorted((a, b) => a.at - b.at)
  for (const [n, p] of order.entries()) p.at = Math.max(p.at, n ? (order[n - 1]?.at ?? 0) + gap : first)
  for (let n = order.length - 1; n >= 0; n--) {
    const p = order[n]
    if (p) p.at = Math.min(p.at, n === order.length - 1 ? last : (order[n + 1]?.at ?? last) - gap)
  }
  const out = [...places]
  for (const p of order) out[p.i] = p.at
  return out
}

export type Tile = { x: number; y: number; w: number; h: number }
/** Fills a box with one tile for each value, as close to square as they fit. Give the largest first. */
export function squares(values: number[], wide: number, tall: number): Tile[] {
  const total = values.reduce((sum, v) => sum + v, 0)
  const areas = values.map((v) => (total ? (v / total) * wide * tall : 0))
  const out: Tile[] = []
  let free: Tile = { x: 0, y: 0, w: wide, h: tall }
  /** How far the worst tile in a strip is from a square. */
  const worst = (strip: number[], side: number) => {
    const sum = strip.reduce((a, b) => a + b, 0)
    return Math.max((side ** 2 * Math.max(...strip)) / sum ** 2, sum ** 2 / (side ** 2 * Math.min(...strip)))
  }
  let i = 0
  while (i < areas.length) {
    const side = Math.min(free.w, free.h)
    const strip = [areas[i] ?? 0]
    while (i + strip.length < areas.length && worst([...strip, areas[i + strip.length] ?? 0], side) <= worst(strip, side)) strip.push(areas[i + strip.length] ?? 0)
    const sum = strip.reduce((a, b) => a + b, 0)
    const thick = side ? sum / side : 0
    let along = 0
    for (const area of strip) {
      const long = thick ? area / thick : 0
      out.push(free.w >= free.h ? { x: free.x, y: free.y + along, w: thick, h: long } : { x: free.x + along, y: free.y, w: long, h: thick })
      along += long
    }
    free = free.w >= free.h ? { ...free, x: free.x + thick, w: free.w - thick } : { ...free, y: free.y + thick, h: free.h - thick }
    i += strip.length
  }
  return out
}
